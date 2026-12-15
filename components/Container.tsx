type Props = {
  as?: string | React.ElementType;
  className?: string;
  children: React.ReactNode;
};

const Container = ({ as: Component = "div", className, children }: Props) => {
  return (
    <Component className={className}>
      <div className="shell break-words pb-12 pt-8 leading-relaxed text-neutral-700 md:pb-16 md:pt-10">
        {children}
      </div>
    </Component>
  );
};

export default Container;
