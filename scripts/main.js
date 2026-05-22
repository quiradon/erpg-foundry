const MODULE_ID = "erpg-foundry";
const DEFAULT_APP_URL = "https://erpg.app";
const WINDOW_ID = "erpg-foundry-window";

const normalizeAppUrl = (value) => {
  const rawValue = typeof value === "string" ? value.trim() : "";
  const fallback = DEFAULT_APP_URL;

  try {
    const parsed = new URL(rawValue || fallback);
    parsed.pathname = "/dashboard";
    parsed.searchParams.set("embedded_client", "foundry");
    return parsed.toString();
  } catch {
    const parsed = new URL(fallback);
    parsed.pathname = "/dashboard";
    parsed.searchParams.set("embedded_client", "foundry");
    return parsed.toString();
  }
};

const getConfiguredAppUrl = () => normalizeAppUrl(game.settings.get(MODULE_ID, "appUrl"));

const openErpg = () => {
  const existingWindow = Object.values(ui.windows ?? {}).find((app) => app.id === WINDOW_ID);
  if (existingWindow) {
    existingWindow.bringToTop();
    return;
  }

  new ErpgFoundryWindow().render(true);
};

const createIframe = () => {
  const iframe = document.createElement("iframe");
  iframe.className = "erpg-foundry-frame";
  iframe.src = getConfiguredAppUrl();
  iframe.title = "eRPG";
  iframe.allow = "clipboard-read; clipboard-write; fullscreen";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  return iframe;
};

const ApplicationV2 = foundry.applications?.api?.ApplicationV2;

const ErpgFoundryWindow = ApplicationV2
  ? class extends ApplicationV2 {
      static DEFAULT_OPTIONS = {
        id: WINDOW_ID,
        tag: "section",
        classes: ["erpg-foundry-window"],
        window: {
          title: "eRPG",
          icon: "fas fa-dice-d20",
          resizable: true,
        },
        position: {
          width: 520,
          height: 760,
        },
      };

      async _renderHTML() {
        return createIframe();
      }

      _replaceHTML(result, content) {
        content.replaceChildren(result);
      }
    }
  : class extends Application {
      static get defaultOptions() {
        return foundry.utils.mergeObject(super.defaultOptions, {
          id: WINDOW_ID,
          title: "eRPG",
          width: 520,
          height: 760,
          resizable: true,
          classes: ["erpg-foundry-window"],
        });
      }

      async _renderInner() {
        return $(createIframe());
      }
    };

const createControlTool = () => ({
  name: MODULE_ID,
  title: "eRPG",
  icon: "fas fa-dice-d20",
  button: true,
  onClick: openErpg,
  visible: true,
});

const addToolToCollection = (tools, tool) => {
  if (Array.isArray(tools)) {
    if (!tools.some((entry) => entry.name === MODULE_ID)) {
      tools.push(tool);
    }
    return true;
  }

  if (tools && typeof tools === "object") {
    if (!tools[MODULE_ID]) {
      tools[MODULE_ID] = {
        ...tool,
        order: 99,
      };
    }
    return true;
  }

  return false;
};

const addSceneControlButton = (controls) => {
  const tool = createControlTool();

  if (Array.isArray(controls)) {
    const targetControl = controls.find((control) => control.name === "token") ?? controls[0];
    if (targetControl) {
      addToolToCollection(targetControl.tools, tool);
    }
    return;
  }

  if (controls instanceof Map) {
    const targetControl = controls.get("token") ?? controls.values().next().value;
    if (targetControl) {
      addToolToCollection(targetControl.tools, tool);
    }
    return;
  }

  if (controls && typeof controls === "object") {
    const targetControl = controls.token ?? controls.tokens ?? Object.values(controls)[0];
    if (targetControl) {
      addToolToCollection(targetControl.tools, tool);
    }
  }
};

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "appUrl", {
    name: "eRPG URL",
    hint: "Base URL used by the eRPG Foundry window. Change this only for local development.",
    scope: "client",
    config: true,
    type: String,
    default: DEFAULT_APP_URL,
  });
});

Hooks.on("getSceneControlButtons", addSceneControlButton);
