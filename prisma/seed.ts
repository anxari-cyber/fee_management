import { seedIfEmpty } from "../lib/seed";

seedIfEmpty()
  .then(async () => {
    console.log("Seed completed.");
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    process.exit(1);
  });
