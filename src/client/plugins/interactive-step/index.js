import { InteractiveStep } from './interactive-step.js';

function findStepper(slide) {
  return (
    slide?.querySelector('interactive-step') ??
    document.querySelector('section.bespoke-active interactive-step')
  );
}

export default {
  name: 'interactive-step',
  install(context) {
    context.registerComponent('interactive-step', InteractiveStep);

    context.addNavigationHandler({
      onPrev(slide) {
        const stepper = findStepper(slide);
        if (!stepper?.steps || stepper.isFirst) return false;

        stepper.prev();
        return true;
      },

      onNext(slide) {
        const stepper = findStepper(slide);
        if (!stepper?.steps || stepper.isLast) return false;

        stepper.next();
        return true;
      },
    });
  },
};
