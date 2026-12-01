const amounts = document.getElementById("amounts");
const note = document.getElementById("checkout-note");
const entry = document.getElementById("coffee-entry");

try {
  const response = await fetch(new URL("links.json", import.meta.url), { cache: "no-cache" });
  if (!response.ok) throw new Error("Missing tip catalog");
  const links = await response.json();
  const destinations = [links.coffee, links.large, links.custom];
  const liveLink = /^https:\/\/buy\.stripe\.com\/(?!test_)[A-Za-z0-9_-]+$/;
  if (!destinations.every(link => typeof link === "string" && liveLink.test(link)) ||
      new Set(destinations).size !== destinations.length) throw new Error("Invalid tip catalog");

  if (entry) entry.hidden = false;
  if (amounts) {
    for (const option of amounts.querySelectorAll("a[data-tip]")) {
      option.href = links[option.dataset.tip];
    }
    amounts.hidden = false;
    note.textContent = "Stripe handles checkout. Apple Pay appears on eligible devices. For a custom tip, enter your amount in checkout.";
  }
} catch {
  if (note) note.textContent = "Tips are currently unavailable. You can keep using every Arrivo feature for free.";
}
