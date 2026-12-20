# Psychopharmacology Explorer

[Deutsche Anleitung](DE.md) · [Data and attribution](ATTRIBUTION.md) · [Release notes](CHANGELOG.md)

How does the picture change when the outcome switches from symptom response to stopping treatment? Explore 51 published risk ratios and their 95% confidence intervals from the same meta-analysis. The app runs offline in English and German.

![Response versus placebo for pooled SSRIs, venlafaxine and mirtazapine with accompanying tables](docs/response.png)

## Run locally

Download the ZIP, extract the whole folder and open `index.html`. Keep the JavaScript and CSS files beside it. No build, account, analytics, patient input or external runtime dependencies. The source and license links open external websites on request.

## A two-minute teaching exercise

1. Choose **Response** and move the pooled SSRI slider one step to the right using the arrow keys. Find the highlighted estimate and its interval in the table.
2. Switch to **Dropout due to adverse effects**. The dose stays selected. Notice that an RR above one now means more people stopped treatment relative to placebo. The vertical scale changes with the outcome.
3. Switch to **All-cause dropout**. Discuss why counting every withdrawal answers a different question. Check the uncertainty bars before drawing conclusions.

![Adverse-effect dropout in dark mode with the same dose selections](docs/dropout.png)

## How to read the charts

The dashed line marks RR = 1. Each panel uses a separate dose scale. Pooled SSRIs use fluoxetine equivalents. The lines connect published model estimates without interpolating new values. The panels cannot establish head-to-head differences or individual SSRI effects.

The source is Table 2 of [Furukawa et al. (2019)](https://doi.org/10.1016/S2215-0366(19)30217-2), covering acute treatment in adults with major depression. At venlafaxine 300 mg/day, the upper response limit is 1.95 in the table and 1.92 in the authors’ analysis log. This version displays 1.95 and flags the unresolved difference.

**For research and education only.** No patient-specific predictions or prescribing advice. Study doses may exceed approved doses.

## Verify and contribute

Run `node --test core.test.cjs` with Node.js 22 or later. Run `sha256sum -c SHA256SUMS` to check the packaged files. The [workflow](.github/workflows/test.yml) includes optional browser tests. Playwright is a development dependency only.

Please report reproducible errors with the selected language, browser, outcome and dose. For data corrections include a source and exact table location. Exclude patient information. Changes to estimates should include a matching test and a changelog entry.

## Licensing

[MIT](LICENSE) covers the original software. The [adapted data](ATTRIBUTION.md) are separately attributed under CC BY 4.0.
