/** Skip to main content: hidden until a keyboard user focuses it. */
const SkipLink = () => (
  <a
    href="#main-content"
    data-fixed-chrome=""
    className="button-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
  >
    Skip to main content
  </a>
);

export default SkipLink;
