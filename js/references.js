import { INTERVALS } from "./music-theory.js";

const CIRCLE_KEYS = [
  { major: "C", minor: "Am" },
  { major: "G", minor: "Em" },
  { major: "D", minor: "Bm" },
  { major: "A", minor: "F♯m" },
  { major: "E", minor: "C♯m" },
  { major: "B", minor: "G♯m" },
  { major: "F♯ / G♭", minor: "D♯m / E♭m" },
  { major: "D♭", minor: "B♭m" },
  { major: "A♭", minor: "Fm" },
  { major: "E♭", minor: "Cm" },
  { major: "B♭", minor: "Gm" },
  { major: "F", minor: "Dm" },
];

const SVG_NS = "http://www.w3.org/2000/svg";

export function initReferences() {
  renderCircle(document.querySelector("#circle-of-fifths"));
  renderIntervals(document.querySelector("#interval-table-body"));
}

function polarToCartesian(center, radius, angleDegrees) {
  const angleRadians = ((angleDegrees - 90) * Math.PI) / 180;
  return {
    x: center + radius * Math.cos(angleRadians),
    y: center + radius * Math.sin(angleRadians),
  };
}

function ringSegmentPath(center, outerRadius, innerRadius, startAngle, endAngle) {
  const outerStart = polarToCartesian(center, outerRadius, endAngle);
  const outerEnd = polarToCartesian(center, outerRadius, startAngle);
  const innerStart = polarToCartesian(center, innerRadius, startAngle);
  const innerEnd = polarToCartesian(center, innerRadius, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerStart.x} ${innerStart.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${innerEnd.x} ${innerEnd.y}`,
    "Z",
  ].join(" ");
}

function renderCircle(container) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 400 400");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-labelledby", "circle-title circle-description");

  const title = document.createElementNS(SVG_NS, "title");
  title.id = "circle-title";
  title.textContent = "Circle of fifths";
  const description = document.createElementNS(SVG_NS, "desc");
  description.id = "circle-description";
  description.textContent = CIRCLE_KEYS.map(({ major, minor }) => `${major} major with relative ${minor}`).join("; ");
  svg.append(title, description);

  CIRCLE_KEYS.forEach((key, index) => {
    const startAngle = index * 30 - 15;
    const endAngle = startAngle + 30;
    const midpoint = index * 30;
    svg.append(
      createSegment(200, 185, 132, startAngle, endAngle, "circle-segment circle-segment-major"),
      createSegment(200, 131, 79, startAngle, endAngle, "circle-segment circle-segment-minor"),
      createLabel(key.major, 200, 158, midpoint, "circle-label"),
      createLabel(key.minor, 200, 105, midpoint, "circle-label minor"),
    );
  });

  const center = document.createElementNS(SVG_NS, "circle");
  center.setAttribute("class", "circle-center");
  center.setAttribute("cx", "200");
  center.setAttribute("cy", "200");
  center.setAttribute("r", "67");
  const centerTitle = createSvgText("Circle", 200, 197, "circle-center-title");
  const centerCopy = createSvgText("clockwise in fifths", 200, 215, "circle-center-copy");
  svg.append(center, centerTitle, centerCopy);
  container.replaceChildren(svg);
}

function createSegment(center, outerRadius, innerRadius, start, end, className) {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("class", className);
  path.setAttribute("d", ringSegmentPath(center, outerRadius, innerRadius, start, end));
  return path;
}

function createLabel(text, center, radius, angle, className) {
  const position = polarToCartesian(center, radius, angle);
  return createSvgText(text, position.x, position.y + 4, className);
}

function createSvgText(text, x, y, className) {
  const element = document.createElementNS(SVG_NS, "text");
  element.setAttribute("class", className);
  element.setAttribute("x", String(x));
  element.setAttribute("y", String(y));
  element.textContent = text;
  return element;
}

function renderIntervals(body) {
  body.replaceChildren();
  for (const interval of INTERVALS) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${interval.semitones}</td>
      <td>${interval.abbreviation}</td>
      <td>${interval.name}</td>
    `;
    body.append(row);
  }
}
