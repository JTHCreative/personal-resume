/* Text and artwork for the project pages in "What I've done". Edit the words here.
   Each key matches a button's data-id in index.html. Page kinds (k): problem, philosophy, solution. */
export const PROJECTS={
  "panel-builder": {
    "title": "Routing panel builder",
    "when": "2022 to 2026",
    "role": "Design & build · Cerebrum Designer",
    "blurb": "Lets operators create the layouts they want on the fly, turning a complicated multi-step process into a visual experience.",
    "img": "img/panel-builder.jpg",
    "pages": [
      {
        "k": "problem",
        "t": "Layouts locked behind an engineer",
        "x": "Changing a routing panel meant a multi-step configuration job that only an engineer could do. Operators were stuck with whatever layout they had been given, even when the show changed."
      },
      {
        "k": "philosophy",
        "t": "Make the job something you can see",
        "x": "Operators never wanted “configuration”. They wanted to put a source where their hand expects it. Reduce the job to exactly that, and the settings screens can disappear."
      },
      {
        "k": "solution",
        "t": "A visual panel builder",
        "x": "Operators pick sources and destinations and place them on the panel directly, seeing the result as they go, with no settings screens in between."
      },
      {
        "k": "solution",
        "t": "The result",
        "x": "Operators now create the layouts they want on the fly, without waiting for an engineer."
      }
    ],
    "bg": "linear-gradient(150deg,#5b8cff,#2147c9)",
    "svg": "<rect x=\"4\" y=\"4.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"10\" y=\"4.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"16\" y=\"4.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"4\" y=\"10.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"10\" y=\"10.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\" fill-opacity=\".45\"/><rect x=\"16\" y=\"10.5\" width=\"4.5\" height=\"4.5\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M6 19h12\"/>"
  },
  "proc-control": {
    "title": "Proc Control",
    "when": "2022 to 2026",
    "role": "UX, UI & build",
    "blurb": "Designed for different formats and platforms, and built from pinnable modules so each operator can assemble their own custom dashboard.",
    "img": "img/proc-control.jpg",
    "pages": [
      {
        "k": "problem",
        "t": "Every desk watches something different",
        "x": "Each operator keeps an eye on a different set of signals. A single fixed screen meant everyone scrolled past controls they never used to reach the few they needed."
      },
      {
        "k": "problem",
        "t": "And it has to run everywhere",
        "x": "The same control had to work across different video formats and on different platforms, from a desk panel to a laptop. Building a separate screen for each combination would never keep up."
      },
      {
        "k": "philosophy",
        "t": "Watch how each desk really works",
        "x": "Sitting with operators showed that nobody used the whole screen. Each person had their own handful of controls, so the interface should start from those, not from everything the system can do."
      },
      {
        "k": "solution",
        "t": "Pinnable modules",
        "x": "I broke the interface into modules that operators pin where they want them. Everyone builds the dashboard they need from the same reliable blocks, and the layout adapts to the format and platform it runs on."
      },
      {
        "k": "solution",
        "t": "The result",
        "x": "One interface that every operator can make their own, instead of a different build for each desk."
      }
    ],
    "bg": "linear-gradient(150deg,#ffbf47,#e07a12)",
    "svg": "<path d=\"M6 4v16M12 4v16M18 4v16\"/><circle cx=\"6\" cy=\"14\" r=\"2.2\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"8\" r=\"2.2\" fill=\"currentColor\"/><circle cx=\"18\" cy=\"12\" r=\"2.2\" fill=\"currentColor\"/>"
  },
  "config-guide": {
    "title": "System configuration guide",
    "when": "2022 to 2026",
    "role": "UX, UI & build",
    "blurb": "A configuration tool that doubles as a helper, pointing the user in the right direction and offering a hand through each step.",
    "img": "img/config-guide.jpg",
    "pages": [
      {
        "k": "problem",
        "t": "A long list with no starting point",
        "x": "Configuring the system was a long list of settings with no sense of order. New users did not know where to start, and mistakes only showed up later, on air."
      },
      {
        "k": "philosophy",
        "t": "Fix the spots where people get stuck",
        "x": "Supporting the tool after launch showed the same few places tripping people up, again and again. Each support call pointed at a step the interface should explain itself."
      },
      {
        "k": "solution",
        "t": "A guide as well as a form",
        "x": "The tool points to the next step, explains what each setting does in plain words, and offers a hand at the points where people used to get stuck."
      },
      {
        "k": "solution",
        "t": "The result",
        "x": "Configuration that new users can complete on their own, with fewer mistakes reaching the live show."
      }
    ],
    "bg": "linear-gradient(150deg,#3fd6b4,#0e8a78)",
    "svg": "<path d=\"M5 6.5l1.6 1.6L9.5 5M12 6.8h7M5 12.5l1.6 1.6 2.9-3.1M12 12.8h7M12 18.8h7\"/><circle cx=\"7\" cy=\"18.8\" r=\"1.8\"/>"
  }
};
