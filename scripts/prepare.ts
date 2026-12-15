import { prepareDatabase } from "../lib/migrate";

prepareDatabase()
  .then(() => {
    console.log("Database ready.");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
