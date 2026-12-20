import { toString } from 'mdast-util-to-string';
import readingTime from 'reading-time';

export default function remarkReadingTime() {
  return (tree, file) => {
    const minutes = Math.max(1, Math.ceil(readingTime(toString(tree)).minutes));
    file.data.astro ??= {};
    file.data.astro.frontmatter ??= {};
    file.data.astro.frontmatter.minutesRead = minutes;
  };
}
