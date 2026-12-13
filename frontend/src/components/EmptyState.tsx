import { Button } from "./Button";
import { IconTile } from "./Icon";

/** Shown when a list has nothing to display yet (no posts, no projects, no results for a filter). */
export function EmptyState({ title, text, action }: { title: string; text: string; action?: { label: string; href: string } }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center" data-reveal>
      <IconTile name="layers" />
      <h3 className="mt-6">{title}</h3>
      <p className="t-small mt-2 text-muted">{text}</p>
      {action && <div className="mt-6"><Button href={action.href} variant="ghost">{action.label}</Button></div>}
    </div>
  );
}
