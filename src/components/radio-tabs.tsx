import type { ReactNode } from "react";

type Tab = { id: string; label: string; content: ReactNode };

type Props = {
  /** Nome do grupo de opções; único na página. */
  name: string;
  label: string;
  tabs: Tab[];
  defaultIndex?: number;
};

/**
 * Abas sem JavaScript: botões de opção e CSS (`.tabs` em `globals.css`). Todo o
 * conteúdo vai no HTML. Suporta até três abas.
 */
export function RadioTabs({ name, label, tabs, defaultIndex = 0 }: Props) {
  return (
    <div className="tabs">
      <fieldset className="flex gap-1 rounded-lg bg-muted p-1">
        <legend className="sr-only">{label}</legend>
        {tabs.map((tab, index) => (
          <label key={tab.id} className="flex-1 cursor-pointer">
            <input
              type="radio"
              name={name}
              value={index}
              defaultChecked={index === defaultIndex}
              className="peer sr-only"
            />
            <span className="block rounded-md px-2 py-1.5 text-center text-sm font-medium text-muted-foreground peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
              {tab.label}
            </span>
          </label>
        ))}
      </fieldset>
      {tabs.map((tab, index) => (
        <div key={tab.id} data-panel={index} className="mt-3">
          {tab.content}
        </div>
      ))}
    </div>
  );
}
