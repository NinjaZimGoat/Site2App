const $ = id => document.getElementById(id);
let tab;

chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
  tab = tabs && tabs[0];

  if (!tab || !tab.url || !/^https:\/\//i.test(tab.url)) {
    $("site").textContent = "Open an HTTPS website first.";
    $("build").disabled = true;
    return;
  }

  $("site").textContent = tab.title || tab.url;
});

function makePackageId(hostname) {
  const labels = hostname.toLowerCase()
    .replace(/^www\./, "")
    .split(".")
    .map(part => {
      let clean = part.replace(/[^a-z0-9_]/g, "").replace(/^[^a-z]+/, "");
      return clean || "site";
    });

  // A fixed reverse-domain prefix avoids invalid IDs for single-label hosts.
  return "com.site2app.web." + labels.reverse().join(".");
}

$("build").addEventListener("click", async () => {
  $("build").disabled = true;
  $("status").textContent = "Starting APK build…";

  try {
    if (!tab || !tab.url || !/^https:\/\//i.test(tab.url)) {
      throw new Error("Open an HTTPS website first.");
    }

    const config = await new Promise(resolve => {
      chrome.storage.local.get(
        ["owner", "repo", "branch", "workflow", "token"],
        resolve
      );
    });

    if (!config.token || !config.owner || !config.repo ||
        !config.branch || !config.workflow) {
      throw new Error(
        "GitHub connection is not set up. Open GitHub connection settings once and save them."
      );
    }

    const siteUrl = new URL(tab.url);
    const appName = (tab.title || siteUrl.hostname)
      .replace(/[^a-zA-Z0-9 ._-]/g, "")
      .trim()
      .slice(0, 40) || "My Website";
    const packageId = makePackageId(siteUrl.hostname);

    const apiUrl =
      `https://api.github.com/repos/${encodeURIComponent(config.owner)}` +
      `/${encodeURIComponent(config.repo)}/actions/workflows/` +
      `${encodeURIComponent(config.workflow)}/dispatches`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": `Bearer ${config.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ref: config.branch,
        inputs: {
          site_url: siteUrl.href,
          app_name: appName,
          package_id: packageId
        }
      })
    });

    if (response.status !== 204) {
      const details = await response.text();
      throw new Error(
        `GitHub returned ${response.status}. Check the saved GitHub connection and token permissions. ${details.slice(0, 200)}`
      );
    }

    $("status").textContent =
      "Build started. Opening GitHub Actions…";

    chrome.tabs.create({
      url: `https://github.com/${config.owner}/${config.repo}/actions`
    });
  } catch (error) {
    $("status").textContent = error.message || String(error);
  } finally {
    $("build").disabled = false;
  }
});
