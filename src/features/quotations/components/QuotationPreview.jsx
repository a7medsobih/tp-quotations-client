import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import QuotationDocument from "@/components/quotation/QuotationDocument";

const INITIAL_PAGE_WIDTH = 794;
const INITIAL_DOCUMENT_HEIGHT = 1123;

function useAvailableWidth(elementRef) {
  const [width, setWidth] = useState(INITIAL_PAGE_WIDTH);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    const updateWidth = (nextWidth) => {
      if (Number.isFinite(nextWidth) && nextWidth > 0) setWidth(nextWidth);
    };
    const getContentWidth = () => {
      const style = window.getComputedStyle(element);
      const padding =
        Number.parseFloat(style.paddingInlineStart) +
        Number.parseFloat(style.paddingInlineEnd);
      updateWidth(element.clientWidth - padding);
    };

    getContentWidth();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", getContentWidth);
      return () => window.removeEventListener("resize", getContentWidth);
    }

    const observer = new ResizeObserver(([entry]) => {
      updateWidth(entry?.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef]);

  return width;
}

export default function QuotationPreview({ quotation, t }) {
  const canvasRef = useRef(null);
  const [documentSize, setDocumentSize] = useState({
    width: INITIAL_PAGE_WIDTH,
    height: INITIAL_DOCUMENT_HEIGHT,
  });
  const deferredQuotation = useDeferredValue(quotation);
  const availableWidth = useAvailableWidth(canvasRef);
  const scale = Math.min(1, availableWidth / documentSize.width);
  const handleDocumentLayout = useCallback((nextSize) => {
    if (nextSize.width > 0 && nextSize.height > 0) setDocumentSize(nextSize);
  }, []);

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-muted shadow-[0_14px_36px_rgb(15_23_42_/_8%)]">
      <div className="h-[calc(100dvh-11rem)] min-h-48 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-gutter:stable] bg-[#e8edf3] lg:h-[calc(100dvh-9rem)] lg:min-h-80">
        <div
          ref={canvasRef}
          className="box-border flex min-h-full w-full min-w-0 justify-center overflow-hidden bg-[radial-gradient(#cbd5e1_0.7px,transparent_0.7px)] [background-size:12px_12px] p-6 max-[40rem]:p-4"
        >
          <div
            className="relative flex-none"
            style={{
              width: documentSize.width * scale,
              height: documentSize.height * scale,
            }}
          >
            <div
              className="absolute left-0 top-0 origin-top-left"
              style={{ transform: `scale(${scale})` }}
            >
              <QuotationDocument
                quotation={deferredQuotation}
                t={t}
                onDocumentLayout={handleDocumentLayout}
                preview
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
