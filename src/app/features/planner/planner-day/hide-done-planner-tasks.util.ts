import { TaskCopy } from '../../tasks/task.model';
import { PlannerDay, ScheduleItem, ScheduleItemType } from '../planner.model';

const isShownTask = (task: TaskCopy): boolean => !task.isDone;

const isShownItem = (item: ScheduleItem): boolean =>
  item.type !== ScheduleItemType.Task || !item.task.isDone;

/**
 * Fork: the plan view shows only what is left to do. Done tasks stay in the
 * stored order of the day (and in the Today view), so the plan view places
 * drops and keyboard moves by task id, never by shown index.
 */
export const hideDonePlannerTasks = (day: PlannerDay): PlannerDay => {
  if (!day?.tasks || !day.scheduledIItems) {
    return day;
  }
  const hiddenCount =
    day.tasks.filter((task) => !isShownTask(task)).length +
    day.scheduledIItems.filter((item) => !isShownItem(item)).length;
  if (hiddenCount === 0) {
    return day;
  }
  return {
    ...day,
    itemsTotal: Math.max(0, (day.itemsTotal ?? 0) - hiddenCount),
    tasks: day.tasks.filter(isShownTask),
    ungroupedTasks: day.ungroupedTasks?.filter(isShownTask),
    secondListTasks: day.secondListTasks?.filter(isShownTask),
    // groups are never empty: a group of only done tasks goes away with them
    taskGroups: day.taskGroups
      ?.map((group) => ({ ...group, tasks: group.tasks.filter(isShownTask) }))
      .filter((group) => group.tasks.length > 0),
    scheduledIItems: day.scheduledIItems.filter(isShownItem),
  };
};
