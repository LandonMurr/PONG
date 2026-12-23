/* pong-absurd.js
   Only three absurd physics modes: regular gravity, inverted gravity,
   and sinusoidal movement.
*/

export const ABSURD_PHYSICS = {
  NORMAL: 0,
  GRAVITY: 1,
  INVERTED_GRAVITY: 2,
  SINUSOIDAL: 3
};

const SPECIAL_PHYSICS = [
  ABSURD_PHYSICS.GRAVITY,
  ABSURD_PHYSICS.INVERTED_GRAVITY,
  ABSURD_PHYSICS.SINUSOIDAL
];

// Strong gravity so the effect is immediately visible on a 20 ms tick.
// (Original absurd build used 1.5 with no cap; this is noticeably greater.)
export const GRAVITY_ACCEL = 1.5;
const SINE_STEP = 0.15;
const SINE_AMPLITUDE = 35;
// Once a bounce's rebound falls below this, the ball stops hopping and
// rolls horizontally instead (avoids phase-through/jitter at surfaces).
export const ROLL_SPEED = 2;
export const BOUNCE_DAMPING = 0.94;

export class AbsurdityManager {
  constructor(game, ball, paddleArray) {
    this.game = game;
    this.ball = ball;
    this.paddleArray = paddleArray;
    this.currentPhysicsMode = ABSURD_PHYSICS.NORMAL;
    this.physicsOverride = null;
    this.physicsModeIndex = 0;
    this.sinePhase = 0;
    this.sineCenterY = null;
  }

  rollPhysicsMode() {
    // 75% chance NORMAL, 25% chance a random special mode on each paddle hit.
    if (Math.random() < 0.75) {
      this.currentPhysicsMode = ABSURD_PHYSICS.NORMAL;
    } else {
      this.currentPhysicsMode =
        SPECIAL_PHYSICS[Math.floor(Math.random() * SPECIAL_PHYSICS.length)];
    }
    this.resetPhysicsAccumulators();
  }

  // Force a specific physics mode (used by debug mode key bindings).
  setPhysicsMode(mode) {
    this.currentPhysicsMode = mode;
    this.resetPhysicsAccumulators();
  }

  resetPhysicsAccumulators() {
    this.physicsOverride = null;
    this.sinePhase = 0;
    this.sineCenterY = null;
    // A paddle hit kicks the ball off the floor/ceiling so gravity can
    // visibly pull it down (or up) again.
    if (this.currentPhysicsMode === ABSURD_PHYSICS.GRAVITY) {
      if (this.ball.direction.y >= 0) {
        this.ball.direction.y = -GRAVITY_ACCEL * 4;
      }
    } else if (this.currentPhysicsMode === ABSURD_PHYSICS.INVERTED_GRAVITY) {
      if (this.ball.direction.y <= 0) {
        this.ball.direction.y = GRAVITY_ACCEL * 4;
      }
    }
  }

  applyPhysics(ball) {
    this.physicsOverride = null;
    switch (this.currentPhysicsMode) {
      case ABSURD_PHYSICS.GRAVITY: {
        const bottomY = this.game.size.y - this.game.padding.y - ball.size.y;
        const atBottom = ball.position.y >= bottomY - 0.5;
        // Rolling or nearly-settled at the floor: snap to a horizontal-only
        // roll so gravity cannot phase the ball through the surface.
        if (atBottom && ball.direction.y >= 0 && ball.direction.y < ROLL_SPEED) {
          ball.position.y = bottomY;
          ball.direction.y = 0;
        } else {
          // No velocity cap: matches the original gravity behaviour.
          ball.direction.y += GRAVITY_ACCEL;
        }
        break;
      }
      case ABSURD_PHYSICS.INVERTED_GRAVITY: {
        const topY = this.game.padding.y;
        const atTop = ball.position.y <= topY + 0.5;
        if (atTop && ball.direction.y <= 0 && ball.direction.y > -ROLL_SPEED) {
          ball.position.y = topY;
          ball.direction.y = 0;
        } else {
          ball.direction.y -= GRAVITY_ACCEL;
        }
        break;
      }
      case ABSURD_PHYSICS.SINUSOIDAL: {
        ball.direction.y = 0;
        if (this.sineCenterY === null) {
          const minY = this.game.padding.y + SINE_AMPLITUDE + 5;
          const maxY =
            this.game.size.y -
            this.game.padding.y -
            ball.size.y -
            SINE_AMPLITUDE -
            5;
          this.sineCenterY = Math.max(
            minY,
            Math.min(maxY, ball.position.y)
          );
        }
        this.sinePhase += SINE_STEP;
        const maxX =
          this.game.size.x - this.game.padding.x - ball.size.x;
        // Clamp horizontally so the ball never lands behind the paddle walls
        // (which would also put it behind the ball-position clamp in updateBall)
        this.physicsOverride = {
          x: Math.max(
            this.game.padding.x,
            Math.min(maxX, ball.position.x + ball.direction.x)
          ),
          y: this.sineCenterY + SINE_AMPLITUDE * Math.sin(this.sinePhase)
        };
        break;
      }
      default:
        break;
    }
  }

}
