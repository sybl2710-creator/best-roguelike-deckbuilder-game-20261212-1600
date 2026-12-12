export const NODE_TYPES = {
  BATTLE: 'battle',
  ELITE: 'elite',
  REST: 'rest',
  SHOP: 'shop',
  EVENT: 'event',
  TREASURE: 'treasure',
  BOSS: 'boss'
};

export function generateMap(rng) {
  const floors = [];
  const totalFloors = 9;

  // Floor 1: 3 starting nodes, all battle or event/rest
  // Floors 2-8: 3-4 nodes per floor
  // Floor 9: Boss node

  for (let f = 0; f < totalFloors; f++) {
    const floorNodes = [];
    const floorNum = f + 1;

    if (floorNum === 9) {
      floorNodes.push({
        id: `f9_0`,
        floor: 9,
        index: 0,
        type: NODE_TYPES.BOSS,
        x: 640,
        y: 110,
        visited: false,
        active: false,
        edges: []
      });
    } else {
      let count = 3;
      if (floorNum === 3 || floorNum === 6) count = 4;
      if (floorNum === 1) count = 3;

      for (let i = 0; i < count; i++) {
        let type = NODE_TYPES.BATTLE;
        if (floorNum === 1) {
          type = i === 1 ? NODE_TYPES.EVENT : NODE_TYPES.BATTLE;
        } else if (floorNum === 4 || floorNum === 8) {
          const roll = rng.float();
          if (roll < 0.3) type = NODE_TYPES.REST;
          else if (roll < 0.5) type = NODE_TYPES.SHOP;
          else if (roll < 0.7) type = NODE_TYPES.TREASURE;
          else type = NODE_TYPES.ELITE;
        } else {
          const roll = rng.float();
          if (roll < 0.45) type = NODE_TYPES.BATTLE;
          else if (roll < 0.65) type = NODE_TYPES.EVENT;
          else if (roll < 0.8) type = NODE_TYPES.SHOP;
          else if (roll < 0.9) type = NODE_TYPES.REST;
          else type = NODE_TYPES.TREASURE;
        }

        const spacing = 180;
        const startX = 640 - ((count - 1) * spacing) / 2;
        const x = startX + i * spacing + rng.range(-15, 15);
        const y = 640 - (f * 65);

        floorNodes.push({
          id: `f${floorNum}_${i}`,
          floor: floorNum,
          index: i,
          type: type,
          x: x,
          y: y,
          visited: false,
          active: false,
          edges: []
        });
      }
    }
    floors.push(floorNodes);
  }

  // Connect edges between floor f and f+1
  for (let f = 0; f < floors.length - 1; f++) {
    const current = floors[f];
    const next = floors[f + 1];

    current.forEach((node, idx) => {
      // Connect to 1-2 closest nodes in next floor
      const sortedNext = [...next].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const connCount = next.length === 1 ? 1 : rng.range(1, 2);
      for (let c = 0; c < connCount && c < sortedNext.length; c++) {
        const target = sortedNext[c];
        if (!node.edges.includes(target.id)) {
          node.edges.push(target.id);
        }
      }
      // Ensure every next node has at least one incoming edge
      if (f === floors.length - 2) {
        next.forEach(n => {
          if (!node.edges.includes(n.id) && c === 0) node.edges.push(n.id);
        });
      }
    });
  }

  // Ensure graph connectivity guarantee
  for (let f = 0; f < floors.length - 1; f++) {
    const next = floors[f + 1];
    next.forEach(n => {
      const hasIncoming = floors[f].some(curr => curr.edges.includes(n.id));
      if (!hasIncoming) {
        // Connect closest node in current floor
        const closest = [...floors[f]].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x))[0];
        if (closest && !closest.edges.includes(n.id)) {
          closest.edges.push(n.id);
        }
      }
    });
  }

  return floors;
}

export function getReachableNodes(mapFloors, currentNodeId) {
  if (!currentNodeId) {
    // Return all floor 1 nodes as reachable
    return mapFloors[0].map(n => n.id);
  }
  for (let f = 0; f < mapFloors.length; f++) {
    for (const node of mapFloors[f]) {
      if (node.id === currentNodeId) {
        return node.edges;
      }
    }
  }
  return [];
}
