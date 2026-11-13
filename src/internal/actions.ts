/**
 * Clicks a control inside a shadow root.
 *
 * Slotted text often sits on top of the shadow control, so the browser's hit test
 * resolves to the host element and Cypress never delivers a normal click to the
 * control. Check what matters (visible, enabled) and then click with force.
 */
export function clickShadowControl<T extends HTMLElement>(
  control: Cypress.Chainable<JQuery<T>>,
  options: { visible?: boolean } = {}
): void {
  const ready = options.visible === false ? control.should("exist") : control.should("be.visible");
  ready.and("not.be.disabled").click({ force: true });
}

/**
 * Clicks an option in the list of an open goa-dropdown.
 *
 * The list is rendered in a popover inside nested shadow roots, and the browser's hit
 * test at the option's centre does not always resolve to the option even though it is
 * on screen, so a normal click intermittently fails with "the center of this element is
 * hidden from view". Bring the option into the list's scrolled area, check that it is
 * visible, then click with force.
 *
 * @param option - Builds the chain that finds the option; called twice.
 */
export function clickListOption<T extends HTMLElement>(option: () => Cypress.Chainable<JQuery<T>>): void {
  option().then(($option) => {
    // A forced click does not scroll, and an option outside the list's scrolled area
    // does not count as visible.
    $option[0].scrollIntoView({ block: "nearest" });
  });
  clickShadowControl(option());
}

/**
 * Checks or unchecks a native checkbox or radio inside a shadow root.
 *
 * GoA renders these inputs with opacity 0 behind a drawn control, so Cypress's
 * actionability check cannot pass. The component listens to the input's own
 * change or click event, which `check`/`uncheck` with force still fire.
 */
export function setShadowChecked<T extends HTMLElement>(control: Cypress.Chainable<JQuery<T>>, checked: boolean): void {
  const enabled = control.should("not.be.disabled");
  if (checked) {
    enabled.check({ force: true });
  } else {
    enabled.uncheck({ force: true });
  }
}
