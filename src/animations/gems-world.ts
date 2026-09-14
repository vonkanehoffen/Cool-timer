import {
  Body,
  ContactMaterial,
  Material,
  Plane,
  Sphere,
  Vec3,
  World,
} from 'cannon-es';

/**
 * The simulation runs in the stage's own pixel units, so the invisible box the
 * gems fall into lines up exactly with the edges of the stage. Gravity is
 * therefore in pixels per second squared, tuned for a brisk drop rather than
 * for realism.
 */
const GRAVITY = 2200;
/** Box depth, as a multiple of a gem's radius. */
const DEPTH_IN_RADII = 3;
/** Gem radius as a fraction of the stage's shorter side. */
const RADIUS_FRACTION = 1 / 13;
/**
 * What fraction of the box's volume the gems actually occupy once settled.
 * Tuned by eye rather than derived: the box is only about one and a half gems
 * deep, so they pack far worse than loose bulk packing would suggest, and
 * "full" here means the settled pile reaches the top of the stage.
 */
const PACKING_FRACTION = 0.38;
const MIN_CAPACITY = 24;
const MAX_CAPACITY = 180;

export type Gem = { body: Body; scale: number };

export type GemWorld = {
  world: World;
  gems: Gem[];
  /** How many gems it takes to fill the box, reached at completion. */
  capacity: number;
  radius: number;
  addGem: (random: () => number) => Gem;
};

/**
 * Builds the invisible box the gems fall into: a floor, two side walls and a
 * shallow front and back, all sized to the stage.
 */
export function createGemWorld(width: number, height: number): GemWorld {
  const radius = Math.min(width, height) * RADIUS_FRACTION;
  const halfDepth = (radius * DEPTH_IN_RADII) / 2;
  const world = new World({ gravity: new Vec3(0, -GRAVITY, 0) });
  const surface = new Material('gem');

  world.allowSleep = true;
  world.addContactMaterial(
    new ContactMaterial(surface, surface, {
      friction: 0.38,
      restitution: 0.12,
    }),
  );

  const addWall = (position: Vec3, axis: Vec3, angle: number) => {
    const wall = new Body({ mass: 0, shape: new Plane(), material: surface });

    wall.position.copy(position);
    wall.quaternion.setFromAxisAngle(axis, angle);
    world.addBody(wall);
  };

  addWall(new Vec3(0, -height / 2, 0), new Vec3(1, 0, 0), -Math.PI / 2);
  addWall(new Vec3(-width / 2, 0, 0), new Vec3(0, 1, 0), Math.PI / 2);
  addWall(new Vec3(width / 2, 0, 0), new Vec3(0, 1, 0), -Math.PI / 2);
  addWall(new Vec3(0, 0, -halfDepth), new Vec3(0, 1, 0), 0);
  addWall(new Vec3(0, 0, halfDepth), new Vec3(0, 1, 0), Math.PI);

  const boxVolume = width * height * halfDepth * 2;
  const gemVolume = (4 / 3) * Math.PI * radius ** 3;
  const capacity = Math.max(
    MIN_CAPACITY,
    Math.min(
      MAX_CAPACITY,
      Math.floor((boxVolume / gemVolume) * PACKING_FRACTION),
    ),
  );
  const gems: Gem[] = [];

  const addGem = (random: () => number): Gem => {
    const scale = 0.85 + random() * 0.3;
    const gemRadius = radius * scale;
    const body = new Body({
      mass: scale ** 3,
      material: surface,
      shape: new Sphere(gemRadius),
      position: new Vec3(
        (random() - 0.5) * (width - gemRadius * 2),
        height / 2 + gemRadius * (2 + random() * 4),
        (random() - 0.5) * (halfDepth * 2 - gemRadius * 2),
      ),
      velocity: new Vec3((random() - 0.5) * 60, 0, 0),
      angularVelocity: new Vec3(
        (random() - 0.5) * 6,
        (random() - 0.5) * 6,
        (random() - 0.5) * 6,
      ),
    });

    // Settled gems fall asleep, so a full box costs almost nothing to simulate.
    body.allowSleep = true;
    body.sleepSpeedLimit = radius * 0.25;
    body.sleepTimeLimit = 0.6;
    body.quaternion.setFromAxisAngle(
      new Vec3(random(), random(), random()),
      random() * Math.PI * 2,
    );

    world.addBody(body);

    const gem = { body, scale };

    gems.push(gem);

    return gem;
  };

  return { world, gems, capacity, radius, addGem };
}
