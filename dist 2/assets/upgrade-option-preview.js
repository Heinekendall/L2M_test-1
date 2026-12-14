(() => {
  let migrationMode =
    new URLSearchParams(location.search).get("titleStepComplete") === "true";
  let forwardingClick = false;
  const copyButtons = new WeakSet();
  const copySelectionObservers = new WeakSet();

  const findCopyButton = () =>
    [...document.querySelectorAll("button")].find(
      (button) => button.textContent.trim() === "Copy an existing course",
    );

  const syncNotifications = () => {
    const searchButton = document.querySelector("#header-search-button");
    if (!searchButton || document.querySelector("[data-l2m-notifications]"))
      return;

    const control = document.createElement("div");
    control.setAttribute("data-l2m-notification-control", "true");
    Object.assign(control.style, {
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
    });

    const button = document.createElement("button");
    button.type = "button";
    button.id = "header-notifications-button";
    button.dataset.l2mNotifications = "true";
    button.setAttribute("aria-label", "Open notifications");
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "header-notifications-panel");
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2Zm6-6v-5a6 6 0 0 0-5-5.91V4a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2Z" fill="currentColor"/></svg>';
    Object.assign(button.style, {
      display: "inline-flex",
      width: "32px",
      height: "32px",
      alignItems: "center",
      justifyContent: "center",
      padding: "0",
      border: "0",
      borderRadius: "6px",
      background: "#e8f0f6",
      color: "#007d95",
      cursor: "pointer",
    });

    const badge = document.createElement("span");
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = "2";
    Object.assign(badge.style, {
      position: "absolute",
      zIndex: "1",
      top: "-4px",
      right: "-5px",
      display: "flex",
      width: "18px",
      height: "18px",
      alignItems: "center",
      justifyContent: "center",
      border: "2px solid #ffffff",
      borderRadius: "50%",
      background: "#216bff",
      color: "#ffffff",
      fontSize: "10px",
      fontWeight: "600",
      lineHeight: "1",
    });

    const panel = document.createElement("div");
    panel.id = "header-notifications-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "header-notifications-title");
    panel.hidden = false;
    Object.assign(panel.style, {
      position: "absolute",
      zIndex: "1000",
      top: "calc(100% + 8px)",
      right: "0",
      width: "min(320px, calc(100vw - 24px))",
      boxSizing: "border-box",
      padding: "16px",
      border: "1px solid #c5cedb",
      borderRadius: "8px",
      background: "#ffffff",
      boxShadow: "0 4px 16px rgb(11 31 58 / 16%)",
      color: "#0b1f3a",
      fontSize: "14px",
    });
    const title = document.createElement("strong");
    title.id = "header-notifications-title";
    title.textContent = "Notifications";
    const list = document.createElement("div");
    list.setAttribute("role", "list");
    const items = [
      {
        title: "The latest MindTap changes to review",
        message:
          "CompTIA Linux+ and LPIC-1 includes updated course content and an updated assignment delivery system.",
        url: `/migration-overview.html${location.search}`,
      },
      {
        title: "Summer 2026 edition expired",
        message: "Availability ended July 31, 2026. Move to the latest edition.",
      },
    ];
    items.forEach(({ title: itemTitle, message }, index) => {
      const item = document.createElement("article");
      item.setAttribute("role", "listitem");
      Object.assign(item.style, {
        padding: "12px 0",
        ...(index ? { borderTop: "1px solid #c5cedb" } : {}),
      });
      const heading = document.createElement("strong");
      heading.textContent = itemTitle;
      const text = document.createElement("p");
      text.textContent = message;
      Object.assign(text.style, {
        margin: "4px 0 0",
        color: "#3d4a60",
      });
      if (items[index].url) {
        const link = document.createElement("a");
        link.href = items[index].url;
        Object.assign(link.style, {
          display: "block",
          color: "inherit",
          textDecoration: "none",
        });
        link.addEventListener("focus", () => {
          link.style.outline = "2px solid #216bff";
          link.style.outlineOffset = "2px";
        });
        link.addEventListener("blur", () => {
          link.style.outline = "";
          link.style.outlineOffset = "";
        });
        link.addEventListener("mouseenter", () => {
          heading.style.textDecoration = "underline";
        });
        link.addEventListener("mouseleave", () => {
          heading.style.textDecoration = "none";
        });
        link.append(heading, text);
        item.append(link);
      } else {
        item.append(heading, text);
      }
      list.append(item);
    });
    panel.append(title, list);
    control.append(button, badge, panel);
    searchButton.after(control);
    button.setAttribute("aria-expanded", "true");

    const closePanel = (restoreFocus = false) => {
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
      if (restoreFocus) button.focus();
    };
    button.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      button.setAttribute("aria-expanded", String(!panel.hidden));
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) closePanel(true);
    });
  };

  const syncOption = () => {
    const copyButton = findCopyButton();
    if (!copyButton) {
      return;
    }

    const heading = [...document.querySelectorAll("h1")].find((item) =>
      item.textContent.includes("integrate with Cengage"),
    );
    if (
      heading &&
      heading.textContent !== "How do you want to integrate with Cengage?"
    ) {
      heading.textContent = "How do you want to integrate with Cengage?";
    }

    const titleEdition = new URLSearchParams(location.search).get(
      "titleEdition",
    );
    if (titleEdition === "latest") {
      const titleHeading = [...document.querySelectorAll("h2")].find((item) =>
        item.textContent.includes(
          "CompTIA Linux+ and LPIC-1 Guide to Linux Certification",
        ),
      );
      const titleDetails = titleHeading?.parentElement?.querySelectorAll("p");
      if (titleDetails?.length >= 2) {
        titleDetails[0].remove();
        if (titleDetails[1].textContent !== "MindTap + eBook")
          titleDetails[1].textContent = "MindTap + eBook";
      }
    }

    let migrationButton = copyButton.parentElement.querySelector(
      '[data-mast-migration-option="true"]',
    );
    if (!migrationButton) {
      migrationButton = copyButton.cloneNode(false);
      migrationButton.dataset.mastMigrationOption = "true";
      const radio = copyButton
        .querySelector("[data-selected]")
        ?.cloneNode(true);
      migrationButton.replaceChildren(
        ...(radio ? [radio] : []),
        document.createTextNode("Move your course to the latest MindTap"),
      );
      migrationButton.addEventListener("click", () => {
        migrationMode = true;
        forwardingClick = true;
        findCopyButton()?.click();
        forwardingClick = false;
        requestAnimationFrame(syncOption);
      });
      copyButton.parentElement.insertBefore(
        migrationButton,
        copyButton.nextSibling,
      );
    }

    const courseTable = document.querySelector(
      'table[aria-label="Legacy courses available to move to MAST"], table[aria-label="Courses available to copy"]',
    );
    const courseTableContainer = courseTable?.parentElement;
    if (
      courseTableContainer &&
      !courseTableContainer.hasAttribute("data-l2m-table-border-reset")
    ) {
      courseTableContainer.setAttribute("data-l2m-table-border-reset", "true");
      Object.assign(courseTableContainer.style, {
        border: "0",
        boxShadow: "none",
        background: "transparent",
      });
    }

    let migrationSummary = copyButton.parentElement.querySelector(
      "[data-l2m-migration-summary]",
    );
    if (!migrationSummary) {
      migrationSummary = document.createElement("section");
      migrationSummary.dataset.l2mMigrationSummary = "true";
      migrationSummary.setAttribute("aria-labelledby", "l2m-summary-title");
      Object.assign(migrationSummary.style, {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        margin: "0 0 20px",
        padding: "24px",
        border: "1px solid #d4d4d4",
        borderRadius: "8px",
        background: "#fff",
        boxShadow: "0 0 5px rgb(0 0 0 / 16%)",
        color: "#454545",
        boxSizing: "border-box",
      });

      const summaryHeading = document.createElement("h2");
      summaryHeading.id = "l2m-summary-title";
      summaryHeading.textContent = "Review the new MindTap content changes";
      Object.assign(summaryHeading.style, {
        margin: "0",
        fontSize: "20px",
        lineHeight: "1.6",
        fontWeight: "600",
      });

      const summaryIntro = document.createElement("p");
      summaryIntro.textContent =
        "Review the migration summary. Matched activities and course settings will carry over; the remaining content may need review or rework.";
      Object.assign(summaryIntro.style, {
        margin: "0",
        fontSize: "14px",
        lineHeight: "1.55",
      });

      const summaryCards = document.createElement("div");
      summaryCards.setAttribute("role", "list");
      Object.assign(summaryCards.style, {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: "16px",
      });

      const makeSummaryCard = (titleText, descriptionText, tone) => {
        const card = document.createElement("article");
        card.setAttribute("role", "listitem");
        Object.assign(card.style, {
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "8px",
          minWidth: "0",
          padding: "16px",
          border: "1px solid #d4d4d4",
          borderRadius: "8px",
          background: tone === "match" ? "#eaf4ff" : "#fff7d6",
          textAlign: "center",
          lineHeight: "1.45",
          letterSpacing: "0.01em",
        });
        const title = document.createElement("strong");
        title.textContent = titleText;
        Object.assign(title.style, {
          color: tone === "match" ? "#0a56a4" : "#8c6300",
          fontSize: "20px",
          lineHeight: "1.35",
          fontWeight: "600",
        });
        const description = document.createElement("p");
        description.textContent = descriptionText;
        Object.assign(description.style, {
          margin: "0",
          fontSize: "14px",
          lineHeight: "1.5",
        });
        card.append(title, description);
        return card;
      };

      summaryCards.append(
        makeSummaryCard(
          "80% automatically matched content.",
          "Existing activities can carry over due dates, points, and assignment settings into your new course.",
          "match",
        ),
        makeSummaryCard(
          "20% of new content needs review",
          "New or changed content may need to be reviewed, but also new activity types have been added to the course to improve your teaching.",
          "review",
        ),
      );
      migrationSummary.append(summaryHeading, summaryIntro, summaryCards);
    }
    if (migrationButton.nextElementSibling !== migrationSummary) {
      migrationButton.after(migrationSummary);
    }
    migrationSummary.style.display = migrationMode ? "flex" : "none";
    migrationSummary.hidden = !migrationMode;
    if (!document.querySelector("[data-l2m-summary-responsive]")) {
      const responsiveStyles = document.createElement("style");
      responsiveStyles.dataset.l2mSummaryResponsive = "true";
      responsiveStyles.textContent =
        "@media (max-width: 700px) { [data-l2m-migration-summary] { margin: 0 0 16px !important; padding: 16px !important; } [data-l2m-migration-summary] [role='list'] { grid-template-columns: 1fr !important; } }";
      document.head.append(responsiveStyles);
    }

    const footer = document.querySelector("main footer");
    const continueButton = [...(footer?.querySelectorAll("button") || [])].find(
      (button) => button.textContent.trim().toUpperCase() === "CONTINUE",
    );
    if (footer && continueButton) {
      let backButton = footer.querySelector("[data-l2m-back-to-title]");
      if (!backButton) {
        backButton = document.createElement("button");
        backButton.type = "button";
        backButton.dataset.l2mBackToTitle = "true";
        backButton.textContent = "‹ Back to Select Title";
        Object.assign(backButton.style, {
          padding: "12px 16px",
          border: "0",
          background: "transparent",
          color: "#ffffff",
          fontSize: "16px",
          fontWeight: "600",
          cursor: "pointer",
        });
        backButton.addEventListener("click", () => {
          const titleParams = new URLSearchParams(location.search);
          titleParams.delete("titleStepComplete");
          location.href = `/select-title.html?${titleParams.toString()}`;
        });
        footer.prepend(backButton);
      }
      Object.assign(footer.style, {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      });
    }

    if (!copyButtons.has(copyButton)) {
      copyButtons.add(copyButton);
      copyButton.addEventListener(
        "click",
        () => {
          if (!forwardingClick) migrationMode = false;
          requestAnimationFrame(syncOption);
        },
        true,
      );
    }

    migrationButton.setAttribute("aria-pressed", String(migrationMode));
    migrationButton
      .querySelector("[data-selected]")
      ?.setAttribute("data-selected", String(migrationMode));
    copyButton.setAttribute("aria-pressed", String(!migrationMode));
    copyButton
      .querySelector("[data-selected]")
      ?.setAttribute("data-selected", String(!migrationMode));

    if (!copySelectionObservers.has(copyButton)) {
      copySelectionObservers.add(copyButton);
      const enforceMigrationSelection = () => {
        if (!migrationMode) return;
        if (copyButton.getAttribute("aria-pressed") !== "false") {
          copyButton.setAttribute("aria-pressed", "false");
        }
        const copySelection = copyButton.querySelector("[data-selected]");
        if (copySelection?.getAttribute("data-selected") !== "false") {
          copySelection?.setAttribute("data-selected", "false");
        }
      };
      new MutationObserver(enforceMigrationSelection).observe(copyButton, {
        attributes: true,
        subtree: true,
        attributeFilter: ["aria-pressed", "data-selected"],
      });
      enforceMigrationSelection();
    }

    const copyCourseTable = document.querySelector(
      'table[aria-label="Courses available to copy"]',
    );
    if (copyCourseTable) {
      copyCourseTable.setAttribute(
        "aria-label",
        migrationMode
          ? "Legacy courses available to move to MAST"
          : "Courses available to copy",
      );
    }
  };

  document.addEventListener(
    "click",
    (event) => {
      const button = event.target.closest("button");
      if (
        !migrationMode ||
        !button ||
        !button.textContent.trim().toUpperCase().startsWith("CONTINUE")
      )
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const table = document.querySelector(
        'table[aria-label="Legacy courses available to move to MAST"]',
      );
      const selectedRow = [...(table?.querySelectorAll("tbody tr") || [])].find(
        (row) => row.querySelector('button[aria-pressed="true"]'),
      );
      const selectedCourse =
        selectedRow?.querySelector("button")?.textContent.trim() ||
        "Summer Linux";
      const cells = [...(selectedRow?.querySelectorAll("td") || [])].map(
        (cell) => cell.textContent.trim(),
      );
      const courseDetailsParams = new URLSearchParams(location.search);
      courseDetailsParams.set("course", selectedCourse);
      if (cells.length > 1) courseDetailsParams.set("startDate", cells[1]);
      if (cells.length > 2) courseDetailsParams.set("endDate", cells[2]);
      courseDetailsParams.delete("titleStepComplete");
      location.href = `/course-details.html?${courseDetailsParams.toString()}`;
    },
    true,
  );

  new MutationObserver(syncOption).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  new MutationObserver(syncNotifications).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  syncNotifications();
  syncOption();
})();
