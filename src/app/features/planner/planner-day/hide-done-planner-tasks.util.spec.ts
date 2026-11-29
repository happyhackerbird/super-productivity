import { TaskCopy } from '../../tasks/task.model';
import { PlannerDay, ScheduleItem, ScheduleItemType } from '../planner.model';
import { hideDonePlannerTasks } from './hide-done-planner-tasks.util';

describe('hideDonePlannerTasks', () => {
  const task = (id: string, isDone = false): TaskCopy =>
    ({ id, isDone, subTaskIds: [] }) as unknown as TaskCopy;
  const scheduled = (t: TaskCopy): ScheduleItem =>
    ({
      id: t.id,
      type: ScheduleItemType.Task,
      task: t,
      start: 0,
      end: 0,
    }) as ScheduleItem;
  const day = (o: Partial<PlannerDay>): PlannerDay =>
    ({
      dayDate: '2026-05-11',
      itemsTotal: 0,
      tasks: [],
      scheduledIItems: [],
      ...o,
    }) as PlannerDay;

  it('returns the same day when nothing is done', () => {
    const d = day({ itemsTotal: 1, tasks: [task('a')] });
    expect(hideDonePlannerTasks(d)).toBe(d);
  });

  it('hides done timed tasks but keeps other scheduled items', () => {
    const calEvent = { id: 'ev', type: ScheduleItemType.CalEvent } as ScheduleItem;
    const shown = hideDonePlannerTasks(
      day({
        itemsTotal: 3,
        scheduledIItems: [scheduled(task('t1', true)), scheduled(task('t2')), calEvent],
      }),
    );
    expect(shown.scheduledIItems.map((item) => item.id)).toEqual(['t2', 'ev']);
    expect(shown.itemsTotal).toBe(2);
  });

  it('keeps groups that still have an open task', () => {
    const shown = hideDonePlannerTasks(
      day({
        itemsTotal: 2,
        tasks: [task('a'), task('b', true)],
        taskGroups: [{ id: 'g1', tasks: [task('a'), task('b', true)] }],
      }),
    );
    expect(shown.taskGroups?.map((g) => g.tasks.map((t) => t.id))).toEqual([['a']]);
  });

  it('drops a group whose tasks are all done and lowers the count', () => {
    const done = task('b', true);
    const shown = hideDonePlannerTasks(
      day({
        itemsTotal: 3,
        tasks: [task('a'), done, task('c', true)],
        ungroupedTasks: [task('a')],
        secondListTasks: [task('c', true)],
        taskGroups: [{ id: 'g1', tasks: [done] }],
      }),
    );
    expect(shown.tasks.map((t) => t.id)).toEqual(['a']);
    expect(shown.ungroupedTasks?.map((t) => t.id)).toEqual(['a']);
    expect(shown.secondListTasks).toEqual([]);
    expect(shown.taskGroups).toEqual([]);
    expect(shown.itemsTotal).toBe(1);
  });
});
