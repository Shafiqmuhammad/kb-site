import { connect } from "./db";

const { migrate, close } = connect();
migrate()
  .then(() => console.log("✓ Migrations applied"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(close);
