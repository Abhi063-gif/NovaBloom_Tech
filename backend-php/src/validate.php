<?php
declare(strict_types=1);

/** Checks a request body field by field and collects messages the forms show next to each field. */
final class Check
{
    public array $errors = [];
    public array $out = [];

    public function __construct(private array $in) {}

    private function raw(string $k)
    {
        return $this->in[$k] ?? null;
    }

    /** A trimmed string. $min = 1 makes it required; $optional = true defaults a missing value to "". */
    public function str(string $k, int $max, int $min = 0, bool $optional = false, bool $trim = true): self
    {
        $v = $this->raw($k);
        if ($v === null && $optional) { $this->out[$k] = ''; return $this; }
        if (!is_string($v)) { $this->errors[$k] ??= 'This field is required.'; return $this; }
        if ($trim) $v = trim($v);
        if (mb_strlen($v) < $min) $this->errors[$k] ??= $min === 1 ? 'This field is required.' : "Use at least $min characters";
        elseif (mb_strlen($v) > $max) $this->errors[$k] ??= "Use at most $max characters";
        $this->out[$k] = $v;
        return $this;
    }

    public function email(string $k, int $max = 190): self
    {
        $this->str($k, $max, 1);
        if (!isset($this->errors[$k]) && filter_var($this->out[$k], FILTER_VALIDATE_EMAIL) === false) $this->errors[$k] = 'Enter a valid email address.';
        return $this;
    }

    public function url(string $k, int $max = 255): self
    {
        $this->str($k, $max, 1);
        if (!isset($this->errors[$k]) && (filter_var($this->out[$k], FILTER_VALIDATE_URL) === false || !preg_match('~^https?://~i', $this->out[$k]))) $this->errors[$k] = 'Enter a full web address starting with http or https.';
        return $this;
    }

    public function oneOf(string $k, array $allowed): self
    {
        $v = $this->raw($k);
        if (!is_string($v) || !in_array($v, $allowed, true)) $this->errors[$k] ??= 'Choose one of: ' . implode(', ', $allowed);
        else $this->out[$k] = $v;
        return $this;
    }

    /** Honeypot field: bots fill it, people never see it. */
    public function honeypot(): bool
    {
        $v = $this->raw('hp');
        if ($v !== null && !is_string($v)) $this->errors['hp'] = 'Invalid';
        return is_string($v) && $v !== '';
    }

    /** Stops with 422 and the field messages if anything failed; otherwise returns the clean values. */
    public function done(): array
    {
        if ($this->errors) fail(422, 'Please check the highlighted fields.', $this->errors);
        return $this->out;
    }
}

function check(array $in): Check
{
    return new Check($in);
}
