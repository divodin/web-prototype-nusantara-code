import { StackIcon } from "./StackIcon";

interface StackListProps {
  names: string[];
  label: string;
}

export function StackList({ names, label }: StackListProps) {
  return (
    <ul className="stack-icons" aria-label={label}>
      {names.map((name) => (
        <li key={name} title={name}>
          <StackIcon name={name} />
          <span className="visually-hidden">{name}</span>
        </li>
      ))}
    </ul>
  );
}
