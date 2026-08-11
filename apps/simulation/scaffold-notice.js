// apps/simulation has no implementation yet — see README.md in this
// directory and docs/architecture/SIMULATION_ARCHITECTURE_V3.md.
console.log(
  "[@vexsul/simulation] Not implemented yet.\n" +
    "See ./README.md and ../../docs/architecture/SIMULATION_ARCHITECTURE_V3.md.\n" +
    "The CURRENT, WORKING simulation code lives inside apps/web at\n" +
    "apps/web/src/services/simulation/ — it runs entirely client-side and\n" +
    "powers the dashboard/asset-passport telemetry UI today. This app\n" +
    "(apps/simulation) is the future STANDALONE service that will publish\n" +
    "over MQTT once the backend exists; it does not replace the web app's\n" +
    "local simulator yet, and nothing has been moved out of apps/web.",
);
process.exit(0);
