// Applies the selected meal-package price to every hiker category.
document.addEventListener("DOMContentLoaded", () => {
  const radios = [...document.querySelectorAll('input[name="eventPackage"]')];
  if (!radios.length) return;
  const chosen = () => radios.find(r => r.checked) || radios[0];

  const standard = JSON.parse(JSON.stringify(PricingEngine.prices));

  function apply() {
    const price = Number(chosen().dataset.price);
    Object.entries(PricingEngine.prices).forEach(([residency, group]) =>
      Object.keys(group).forEach(type => group[type] = price || standard[residency][type]));
    document.getElementById("eventParking")?.dispatchEvent(new Event("change"));
  }
  radios.forEach(r => r.addEventListener("change", apply));
  apply();
});
