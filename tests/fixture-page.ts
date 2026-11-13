/** Local fixture pages under cypress/pages, served by Cypress from the project root. */
export type FixturePage = "buttons" | "forms" | "widgets" | "display";

/**
 * Major version of @abgov/web-components the fixture pages load: "2" when the suite
 * runs with WC=2 (the pinned 2.x package, see cypress.config.ts), otherwise "3".
 */
export function webComponentsMajor(): "2" | "3" {
  return Cypress.expose("webComponents") === "2" ? "2" : "3";
}

export function visitFixturePage(page: FixturePage): void {
  cy.visit(`cypress/pages/${page}.html?wc=${webComponentsMajor()}`);
  cy.get("html").should("have.attr", "data-web-components", webComponentsMajor());
}

/** `it` for behaviour that only exists in web-components 3.x (for example the label slot). */
export const itOn3 = webComponentsMajor() === "3" ? it : it.skip;

/**
 * Makes the browser's hit test miss every dropdown option: `document.elementFromPoint`
 * answers null whenever the point is on an `li[role="option"]`. Cypress then refuses a
 * normal click with "the center of this element is hidden from view", which is how a
 * visible option intermittently failed in a consuming application.
 */
export function breakHitTestOnDropdownOptions(): void {
  cy.document({ log: false }).then((doc) => {
    const elementFromPoint = doc.elementFromPoint.bind(doc);
    cy.stub(doc, "elementFromPoint").callsFake((x: number, y: number) => {
      const top = elementFromPoint(x, y);
      let deepest = top;
      while (deepest?.shadowRoot) {
        const inner = deepest.shadowRoot.elementFromPoint(x, y);
        if (!inner || inner === deepest) break;
        deepest = inner;
      }
      return deepest?.closest('li[role="option"]') ? null : top;
    });
  });
}
