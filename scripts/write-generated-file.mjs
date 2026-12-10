import { randomUUID } from "node:crypto";
import { open, rename, unlink } from "node:fs/promises";
import path from "node:path";

export async function stageGeneratedFile(file, contents) {
  const temp = path.join(
    path.dirname(file),
    "." + path.basename(file) + "-" + randomUUID() + ".tmp",
  );
  function discard() {
    return unlink(temp).catch((error) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
  const handle = await open(temp, "wx");
  try {
    try {
      await handle.writeFile(contents);
    } finally {
      await handle.close();
    }
  } catch (error) {
    await discard();
    throw error;
  }
  return { publish: () => rename(temp, file), discard };
}

export async function writeGeneratedFile(file, contents) {
  const staged = await stageGeneratedFile(file, contents);
  try {
    await staged.publish();
  } finally {
    await staged.discard();
  }
}
