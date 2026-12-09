"use strict";

(() => {
  const byId = id => document.getElementById(id);
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  function citation(id, title) {
    const link = make("a", title);
    link.href = document.querySelector("#" + id + " a").href;
    return link;
  }

  function table(caption, headers, rows) {
    const node = make("table");
    node.createCaption().textContent = caption;
    const head = node.createTHead().insertRow();
    for (const title of headers) {
      const cell = make("th", title);
      cell.scope = "col";
      head.append(cell);
    }
    const body = node.createTBody();
    for (const values of rows) {
      const row = body.insertRow();
      values.forEach((value, index) => {
        const cell = make(index === 0 ? "th" : "td", value);
        if (index === 0) cell.scope = "row";
        row.append(cell);
      });
    }
    return node;
  }

  // The original tracker's search folds accents, punctuation and case.
  function normalized(value) {
    return String(value).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function startExplorer(data) {
    const form = byId("explorer-form");
    const picker = byId("nation-picker");
    const query = byId("query");
    const advisory = byId("advisory-filter");
    const stage = byId("project-filter");
    const status = byId("record-status");
    const profile = byId("nation-profile");
    const dateFmt = new Intl.DateTimeFormat("en-CA", {dateStyle: "medium", timeZone: "UTC"});
    const date = iso => iso ? dateFmt.format(new Date(iso + "T00:00:00Z")) : "Date unavailable";
    const defaultBand = "306";
    const stageMatches = project => stage.value === "all" || project.stage === stage.value;

    function matches(nation) {
      const term = normalized(query.value);
      const bandTerm = term.replace(/^0+(?=\d)/, "");
      if (term && !normalized(nation.name).includes(term) && !nation.band.startsWith(bandTerm)) return false;
      if (advisory.value === "missing" && nation.advisories.length) return false;
      if (["active", "lifted"].includes(advisory.value) &&
          !nation.advisories.some(row => row.status.toLowerCase() === advisory.value)) return false;
      return stage.value === "all" || nation.projects.some(stageMatches);
    }

    function renderProfile(nation) {
      profile.replaceChildren();
      if (!nation) return;
      const heading = make("h4", nation.name);
      const label = make("p", "ISC listing " + nation.band + " · October 20, 2026", "kicker");
      profile.append(label, heading);
      const panel = make("div", undefined, "profile-columns");
      const systems = make("div");
      systems.append(make("h5", "Advisory history"));
      if (!nation.advisories.length) {
        systems.append(make("p", "No long-term advisory row in this export. Household water access and short-term notices need other evidence."));
      }
      for (const row of nation.advisories) {
        const card = make("div", undefined, "episode");
        card.append(make("strong", row.system), make("p", row.type + " · " + row.status + " in snapshot"));
        const end = row.lifted ? "Lifted " + date(row.lifted) : "Active at the snapshot date";
        card.append(make("p", "Issued " + date(row.issued) + ". Long-term since " + date(row.longTermSince) + ". " + end + ".", "note"));
        card.append(make("small", "Record " + row.id + " · Work phase: " + (row.phase || "Unreported")));
        systems.append(card);
      }
      systems.append(citation("s1", "ISC advisory and project map"));
      const funding = make("div");
      funding.append(make("h5", "Named investment"));
      const example = nation.fundingExample;
      if (example) {
        funding.append(make("strong", "$" + (example.cad / 1e6).toFixed(1) + " million", "money"));
        funding.append(make("p", example.title + ". " + example.milestone));
      } else {
        funding.append(make("p", "This listing is outside the five projects in the June backgrounder. Its total funding is unknown here."));
      }
      funding.append(citation("s3", "June 23 funding backgrounder"));
      panel.append(systems, funding);
      profile.append(panel);
      const projects = nation.projects.filter(stageMatches);
      const details = make("details", undefined, "project-details");
      details.append(make("summary", "Inspect " + projects.length + " project " + (projects.length === 1 ? "row" : "rows")));
      if (projects.length) {
        details.append(table("Project rows for " + nation.name, ["Project", "Stage", "ISC row"], projects.map(p => [p.title, p.stage, p.id])));
      } else {
        details.append(make("p", "No project rows at this stage in the snapshot."));
      }
      details.append(make("p", "The export can associate funding with more than one community. These rows carry no allocated dollar amounts.", "note"), citation("s1", "Inspect the ISC source"));
      profile.append(details);
    }

    function render(preferred = picker.value) {
      const found = data.nations.filter(matches);
      picker.replaceChildren(...found.map(n => new Option(n.name + " (" + n.band + ")", n.band)));
      picker.disabled = !found.length;
      if (!found.length) picker.add(new Option("No matching listings", ""));
      if (found.some(n => n.band === preferred)) picker.value = preferred;
      const nation = found.find(n => n.band === picker.value);
      status.textContent = nation ? found.length + " of " + data.nations.length + " Nation listings match. Showing " + nation.name + "." : "No matching listings. Change a filter or reset the explorer.";
      renderProfile(nation);
    }

    query.addEventListener("input", () => render());
    for (const control of [advisory, stage, picker]) control.addEventListener("change", () => render());
    form.addEventListener("submit", e => e.preventDefault());
    form.addEventListener("reset", () => requestAnimationFrame(() => render(defaultBand)));
    for (const link of document.querySelectorAll("[data-inspect]")) {
      link.addEventListener("click", e => {
        e.preventDefault();
        query.value = "";
        advisory.value = "all";
        stage.value = "all";
        render(link.dataset.inspect);
        byId("explorer-heading").focus();
        byId("explorer").scrollIntoView();
      });
    }
    byId("data-error").hidden = true;
    render(defaultBand);
    document.documentElement.classList.add("explorer-ready");
  }

  function startScenario() {
    const form = byId("scenario-form");
    const growth = byId("cost-growth");
    const rule = byId("funding-rule");
    const dollars = new Intl.NumberFormat("en-CA", {style: "currency", currency: "CAD", maximumFractionDigits: 0});
    const million = n => "$" + (n / 1e6).toFixed(3) + " million";

    function render() {
      const g = Number(growth.value);
      const f = {flat: 0, indexed: 2, matched: g}[rule.value];
      byId("growth-value").value = g + "%";
      growth.setAttribute("aria-valuetext", g + " percent");
      const years = Array.from({length: 10}, (_, i) => ({
        year: i + 1,
        cost: 1e6 * (1 + g / 100) ** i,
        funding: 1e6 * (1 + f / 100) ** i
      }));
      const gap = years.reduce((sum, row) => sum + row.cost - row.funding, 0);
      const last = years[9];
      const coverage = (100 * last.funding / last.cost).toFixed(1);
      const balance = Math.abs(gap) < 0.5 ? "Ten-year funding matches modeled operating costs." : gap > 0
        ? "The ten-year operating shortfall is " + million(gap) + "."
        : "Ten-year funding exceeds modeled operating costs by " + million(-gap) + ".";
      byId("scenario-summary").textContent = balance + " Year-ten funding covers " + coverage + "% of modeled cost.";
      const chart = byId("scenario-chart");
      chart.replaceChildren(make("p", "Operating costs and available funding", "chart-title"));
      const max = Math.max(last.cost, last.funding);
      for (const i of [0, 4, 9]) {
        const row = years[i];
        const pair = make("div", undefined, "bar-pair");
        pair.append(make("strong", "Year " + row.year));
        for (const [key, label] of [["cost", "Cost"], ["funding", "Funds"]]) {
          const line = make("div", undefined, "bar-line");
          const track = make("span", undefined, "bar-track");
          const fill = make("span", undefined, "bar " + key);
          fill.style.width = (100 * row[key] / max) + "%";
          track.append(fill);
          line.append(make("span", label), track, make("span", "$" + (row[key] / 1e6).toFixed(3) + "M"));
          pair.append(line);
        }
        chart.append(pair);
      }
      byId("annual-rows").replaceChildren(table("Annual amounts in Canadian dollars, rounded to the dollar", ["Year", "Cost", "Funding", "Cost less funding"], years.map(row => [row.year, dollars.format(row.cost), dollars.format(row.funding), dollars.format(row.cost - row.funding)])));
    }
    form.addEventListener("input", render);
    form.addEventListener("change", render);
    form.addEventListener("reset", () => requestAnimationFrame(render));
    render();
    document.documentElement.classList.add("scenario-ready");
  }

  startScenario();
  if (Array.isArray(window.PAPER_EVIDENCE?.nations) && window.PAPER_EVIDENCE.nations.length) {
    startExplorer(window.PAPER_EVIDENCE);
  }
})();
