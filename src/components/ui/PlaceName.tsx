export function PlaceName({ name, mr, sub = false }: { name: string; mr: string; sub?: boolean }) {
  return (
    <>
      <span className="en-only">{name}</span>
      <span className="mr-only deva" lang="mr">
        {mr}
      </span>
      {sub && (
        <>
          <span className="en-only deva ml-2 text-[0.7em] font-normal text-muted" lang="mr">
            {mr}
          </span>
          <span className="mr-only ml-2 text-[0.7em] font-normal text-muted">{name}</span>
        </>
      )}
    </>
  );
}
