const OFFICIAL_RELEASE_URL = "https://github.com/Zleap-AI/SAG/releases";

export interface UpdaterErrorPresentation {
  kind: "signature-mismatch" | "generic";
  title: string;
  message: string;
  detail: string;
  actionLabel?: string;
  actionUrl?: string;
}

export function describeUpdaterError(error: unknown): UpdaterErrorPresentation {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const signatureMismatch = /code signature.*did not pass validation/i.test(errorMessage);

  if (signatureMismatch) {
    return {
      kind: "signature-mismatch",
      title: "Cannot auto-update",
      message: "This SAG install cannot verify the signature on the official update package.",
      detail:
        "This often happens when moving from a local test build to a signed release."
        + "Download the latest version from the official releases page and reinstall once; your data is kept,"
        + "then auto-update will work again.",
      actionLabel: "Open official downloads",
      actionUrl: OFFICIAL_RELEASE_URL,
    };
  }

  return {
    kind: "generic",
    title: "Update failed",
    message: "SAG could not complete the automatic update.",
    detail: errorMessage || "Unknown error. Export diagnostic logs and try again.",
  };
}
