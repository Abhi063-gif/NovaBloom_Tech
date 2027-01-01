import type { connect as cfConnect, Socket } from "cloudflare:sockets";
import type { Mail, Mailer } from "./mailer.js";

export type WorkerSmtpConfig = {
  host: string;
  port: number;
  user: string;
  pass: string;
  mailFrom: string;
  connectFn?: typeof cfConnect;
};

const enc = new TextEncoder();
const dec = new TextDecoder();

const cleanHeader = (v: string) => v.replace(/[\r\n]+/g, " ").trim();

function toBase64Bytes(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin);
}

const toBase64Utf8 = (s: string) => toBase64Bytes(enc.encode(s));

const encodeSubject = (s: string) => `=?UTF-8?B?${toBase64Utf8(cleanHeader(s))}?=`;

function wrapBase64(b64: string): string {
  return b64.replace(/.{1,76}/g, "$&\r\n").replace(/\r\n$/, "");
}

function buildMimeMessage(mail: Mail, mailFrom: string, domain: string): string {
  const from = cleanHeader(mailFrom);
  const to = cleanHeader(mail.to);
  const id = `${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 10)}@${domain}`;
  const headers = [
    `From: NovaBloom <${from}>`,
    `To: ${to}`,
    ...(mail.replyTo ? [`Reply-To: ${cleanHeader(mail.replyTo)}`] : []),
    `Subject: ${encodeSubject(mail.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${id}>`,
    `MIME-Version: 1.0`,
  ];

  if (!mail.html) {
    return [
      ...headers,
      `Content-Type: text/plain; charset=UTF-8`,
      `Content-Transfer-Encoding: base64`,
      ``,
      wrapBase64(toBase64Utf8(mail.text)),
      ``,
    ].join("\r\n");
  }

  const boundary = `nb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return [
    ...headers,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapBase64(toBase64Utf8(mail.text)),
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapBase64(toBase64Utf8(mail.html)),
    ``,
    `--${boundary}--`,
    ``,
  ].join("\r\n");
}

function createLineReader(reader: ReadableStreamDefaultReader<Uint8Array>) {
  let buf = "";
  return async (): Promise<{ code: number; text: string }> => {
    const lines: string[] = [];
    while (true) {
      let nl = buf.indexOf("\n");
      while (nl === -1) {
        const { value, done } = await reader.read();
        if (done) throw new Error("SMTP connection closed unexpectedly");
        buf += dec.decode(value, { stream: true });
        nl = buf.indexOf("\n");
      }
      const line = buf.slice(0, nl).replace(/\r$/, "");
      buf = buf.slice(nl + 1);
      lines.push(line);
      if (/^\d{3} /.test(line) || /^\d{3}$/.test(line)) {
        return { code: Number(line.slice(0, 3)), text: lines.join("\n") };
      }
    }
  };
}

/**
 * SMTP client for Cloudflare Workers using `cloudflare:sockets`.
 * Supports port 465 (implicit TLS) and port 587 (STARTTLS). Note: port 25 is blocked by Cloudflare Workers.
 */
export function createWorkerSmtpMailer(cfg: WorkerSmtpConfig): Mailer {
  const domain = cfg.mailFrom.split("@")[1]?.replace(/[^a-zA-Z0-9.-]/g, "") || "novabloomtech.in";

  return async (mail) => {
    const dial = cfg.connectFn ?? (await import("cloudflare:sockets")).connect;
    const useImplicitTls = cfg.port === 465;
    let socket: Socket = dial(
      { hostname: cfg.host, port: cfg.port },
      { secureTransport: useImplicitTls ? "on" : "starttls" },
    );

    try {
      await socket.opened;
      let reader = socket.readable.getReader();
      let writer = socket.writable.getWriter();
      let readReply = createLineReader(reader);

      const send = async (cmd: string, expected: number[]) => {
        await writer.write(enc.encode(`${cmd}\r\n`));
        const reply = await readReply();
        if (!expected.includes(reply.code)) {
          throw new Error(`SMTP ${cmd.split(" ")[0]} failed (${reply.code}): ${reply.text.slice(0, 160)}`);
        }
        return reply;
      };

      const greeting = await readReply();
      if (greeting.code !== 220) throw new Error(`SMTP greeting failed (${greeting.code})`);

      let ehlo = await send(`EHLO ${domain}`, [250]);

      if (!useImplicitTls) {
        await send("STARTTLS", [220]);
        reader.releaseLock();
        writer.releaseLock();
        socket = socket.startTls();
        await socket.opened;
        reader = socket.readable.getReader();
        writer = socket.writable.getWriter();
        readReply = createLineReader(reader);
        ehlo = await send(`EHLO ${domain}`, [250]);
      }

      if (ehlo.text.toUpperCase().includes("PLAIN")) {
        const token = toBase64Utf8(`\0${cfg.user}\0${cfg.pass}`);
        await send(`AUTH PLAIN ${token}`, [235]);
      } else {
        await send("AUTH LOGIN", [334]);
        await send(toBase64Utf8(cfg.user), [334]);
        await send(toBase64Utf8(cfg.pass), [235]);
      }

      await send(`MAIL FROM:<${cleanHeader(cfg.mailFrom)}>`, [250]);
      await send(`RCPT TO:<${cleanHeader(mail.to)}>`, [250, 251]);
      if (mail.bcc) await send(`RCPT TO:<${cleanHeader(mail.bcc)}>`, [250, 251]);
      await send("DATA", [354]);

      const mime = buildMimeMessage(mail, cfg.mailFrom, domain);
      const stuffed = mime.replace(/(^|\r\n)\./g, "$1..");
      await writer.write(enc.encode(`${stuffed}\r\n.\r\n`));
      const dataReply = await readReply();
      if (dataReply.code !== 250) {
        throw new Error(`SMTP DATA failed (${dataReply.code}): ${dataReply.text.slice(0, 160)}`);
      }

      await writer.write(enc.encode("QUIT\r\n")).catch(() => undefined);
    } catch (e) {
      console.error(`Mail to ${mail.to} failed: ${e instanceof Error ? e.message : "unknown error"}`);
      throw e;
    } finally {
      await socket.close().catch(() => undefined);
    }
  };
}
