export default function ProjectTitle({ title, as: Heading, id }) {
  const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length));

  return (
    <Heading
      id={id}
      className="display exhibit-title"
      style={{ "--title-length": longestWord }}
    >
      {title}
    </Heading>
  );
}
