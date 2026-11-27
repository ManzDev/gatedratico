import { createBuilder } from '../../engine/builder.js';

export async function build(config) {
  const builder = await createBuilder(config);
  await builder.init();
  await builder.buildAll();
}
