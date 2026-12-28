import { useEffect, useLayoutEffect, useState } from "react";

const nextFrame = () =>
  new Promise((resolve) => window.requestAnimationFrame(resolve));

async function waitForLayoutAssets(root) {
  if (document.fonts?.ready) await document.fonts.ready;
  const images = [...(root?.querySelectorAll("img") || [])];
  await Promise.all(
    images.map(
      (image) => image.decode?.().catch(() => undefined) || Promise.resolve(),
    ),
  );
  await nextFrame();
}

function paginate(blocks, heights, contentHeight, sectionHeights) {
  const pages = [];
  let page = [];
  let usedHeight = 0;
  const sections = new Set();

  for (const [index, block] of blocks.entries()) {
    const section = block.section;
    const sectionHeight =
      section && !sections.has(section) ? sectionHeights[section] || 0 : 0;
    const blockHeight = heights[index] || 0;

    if (
      page.length &&
      usedHeight + sectionHeight + blockHeight > contentHeight
    ) {
      pages.push(page);
      page = [];
      usedHeight = 0;
      sections.clear();
    }

    const nextSectionHeight =
      section && !sections.has(section) ? sectionHeights[section] || 0 : 0;
    page.push(block);
    usedHeight += nextSectionHeight + blockHeight;
    if (section) sections.add(section);
  }

  if (page.length) pages.push(page);
  return pages.length ? pages : [[]];
}

export function usePagination({ blocks, measureRef, onPaginated }) {
  const [layout, setLayout] = useState({ source: null, pages: [] });
  const pages = layout.source === blocks ? layout.pages : [blocks];

  useLayoutEffect(() => {
    let cancelled = false;

    const measure = async () => {
      const root = measureRef.current;
      if (!root) return;
      await waitForLayoutAssets(root);
      if (cancelled) return;

      const content = root.querySelector("[data-measure-content]");
      if (!content) return;
      const contentHeight = content.offsetHeight;
      const heights = [...content.querySelectorAll("[data-measure-block]")].map(
        (block) => block.offsetHeight,
      );
      const sectionHeights = Object.fromEntries(
        [...root.querySelectorAll("[data-measure-section]")].map((section) => [
          section.dataset.measureSection,
          section.offsetHeight,
        ]),
      );

      const nextPages = paginate(
        blocks,
        heights,
        contentHeight,
        sectionHeights,
      );
      setLayout({ source: blocks, pages: nextPages });
    };

    measure();
    return () => {
      cancelled = true;
    };
  }, [blocks, measureRef]);

  useEffect(() => {
    if (layout.source === blocks && layout.pages.length) {
      onPaginated?.(layout.pages.length);
    }
  }, [blocks, layout, onPaginated]);

  return pages;
}
