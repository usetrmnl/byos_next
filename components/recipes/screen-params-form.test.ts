/// <reference types="jest" />

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { z } from "zod";
import { paramsSchema as calendarParams } from "@/app/(app)/recipes/screens/calendar/calendar";
import { zodObjectToParamDefinitions } from "@/lib/recipes/zod-form";
import { ScreenParamsForm } from "./screen-params-form";

// The form only needs the schema, not the Next.js font loader used by the renderer.
jest.mock("@/utils/pre-satori", () => ({ PreSatori: () => null }));

describe("multiline recipe parameters", () => {
	it("only opts string fields into multiline editing", () => {
		const fields = zodObjectToParamDefinitions(
			z.object({
				feeds: z.string().default("").meta({ multiline: true }),
				notes: z.string().meta({ multiline: true }).optional(),
				timezone: z.string().default("UTC"),
				count: z.number().meta({ multiline: true }),
			}),
		);

		expect(fields.feeds).toEqual({
			label: "Feeds",
			type: "string",
			default: "",
			multiline: true,
		});
		expect(fields.notes.multiline).toBe(true);
		expect(fields.timezone.multiline).toBeUndefined();
		expect(fields.count.multiline).toBeUndefined();
	});

	it("renders saved lines in a textarea and keeps ordinary inputs", () => {
		const urls = "https://example.com/a.ics\nhttps://example.com/b.ics";
		const paramsSchema = zodObjectToParamDefinitions(calendarParams);
		const html = renderToStaticMarkup(
			createElement(ScreenParamsForm, {
				slug: "calendar",
				paramsSchema,
				initialValues: calendarParams.parse({ icsUrl: urls }),
				updateAction: async () => ({ success: true as const }),
			}),
		);

		expect(html).toMatch(/<textarea[^>]*id="icsUrl"/);
		expect(html).toContain(`>${urls}</textarea>`);
		expect(html).toMatch(/<input(?=[^>]*id="timezone")(?=[^>]*type="text")/);
		expect(html).toMatch(
			/<input(?=[^>]*id="dayStartHour")(?=[^>]*type="number")/,
		);
	});
});
