import { anyApi } from "convex/server";

/**
 * The app talks to the Convex backend that the live site uses.
 * `anyApi` resolves paths like api.pets.listMyPets to the function name
 * the backend expects, without needing generated types in this repository.
 */
export const api = anyApi;
