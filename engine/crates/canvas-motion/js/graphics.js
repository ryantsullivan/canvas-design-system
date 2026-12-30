// A browser can lose the graphics that WebGL draws with, such as on a machine that has just started. What was
// drawn with them is white from then on, and nothing says so. So a render asks after each frame.

const drawing = new Set();

/** Remember what draws with WebGL. */
export function watchGraphics(G = globalThis) {
  const { prototype } = G.HTMLCanvasElement;
  const { getContext } = prototype;
  prototype.getContext = function (kind, ...more) {
    const context = getContext.call(this, kind, ...more);
    if (context && /webgl/.test(kind)) drawing.add(context);
    return context;
  };
}

/** Whether anything on the page draws with WebGL. */
export const drawsWithGraphics = () => drawing.size > 0;

/** Whether something that is on the page has lost them. A scene may let go of what it has taken off. */
export const lostGraphics = () =>
  [...drawing].some((context) => context.canvas.isConnected && context.isContextLost());
