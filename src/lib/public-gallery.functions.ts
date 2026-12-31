import { createServerFn } from "@tanstack/react-start";

import { loadPublicGallery } from "./public-gallery.server";

// Public on purpose: it takes no input and returns only published photos in active chapters.
export const getPublicGallery = createServerFn({ method: "GET" }).handler(() => loadPublicGallery());
