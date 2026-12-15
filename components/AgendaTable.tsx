type AgendaTableRowProps = {
  time: string;
  children: React.ReactNode;
};

const AgendaTableRow = ({ time, children }: AgendaTableRowProps) => {
  return (
    // swmailer still identifies rows by these flex-direction classes.
    <div
      data-agenda-row
      className="grid grid-cols-[7.5rem_minmax(0,1fr)] flex-col gap-2 border-b border-neutral-200 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4 lg:flex-row"
    >
      <div
        data-agenda-time
        className="font-mono text-sm tabular-nums leading-6 text-neutral-600 md:text-base"
      >
        {time}
      </div>
      <div
        data-agenda-session
        className="grid min-w-0 gap-4 [overflow-wrap:anywhere] sm:grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))]"
      >
        {children}
      </div>
    </div>
  );
};

type AgendaTableTopicProps = {
  title: string;
  children?: React.ReactNode;
};

const AgendaTableTopic = ({ title, children }: AgendaTableTopicProps) => {
  return (
    <div className="min-w-0">
      <div className="text-base font-medium leading-6 text-neutral-950">
        {title}{" "}
      </div>
      {children && (
        <div className="text-sm leading-6 text-neutral-600">{children} </div>
      )}
    </div>
  );
};

type AgendaTableProps = {
  children: React.ReactNode;
};

const AgendaTable = ({ children }: AgendaTableProps) => {
  return <div className="my-6 border-t border-neutral-300">{children}</div>;
};

AgendaTable.Row = AgendaTableRow;
AgendaTable.Topic = AgendaTableTopic;

export default AgendaTable;
