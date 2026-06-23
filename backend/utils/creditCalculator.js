/**
 * Calculates green credits and default weights based on item types.
 *
 * @param {string} itemType - The type of e-waste ('battery', 'phone', 'cable', 'laptop', 'other')
 * @returns {object} { credits: number, defaultWeight: number }
 */
export const calculateEcoMetrics = (itemType) => {
  const normalized = itemType.toLowerCase();

  switch (normalized) {
    case 'battery':
      return { credits: 15, defaultWeight: 0.05, fillIncrement: 8 };
    case 'phone':
      return { credits: 100, defaultWeight: 0.2, fillIncrement: 15 };
    case 'cable':
      return { credits: 25, defaultWeight: 0.1, fillIncrement: 10 };
    case 'laptop':
      return { credits: 250, defaultWeight: 2.0, fillIncrement: 30 };
    case 'other':
    default:
      return { credits: 10, defaultWeight: 0.15, fillIncrement: 5 };
  }
};
