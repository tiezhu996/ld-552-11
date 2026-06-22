import { Checkbox, DatePicker, Empty, Select, Space, Typography } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useEffect, useState } from 'react';
import { api } from '../utils/api';

const { Title, Text } = Typography;

export default function OnboardingPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [tasks, setTasks] = useState<OnboardingTask[]>([]);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);

  const loadCandidates = async (): Promise<void> => {
    const { data } = await api.get('/candidates');
    setCandidates(data);
  };

  const loadTasks = async (candidateId: number): Promise<void> => {
    const { data } = await api.get('/onboarding/tasks', { params: { candidateId } });
    setTasks(data);
  };

  const handleGenerate = async (): Promise<void> => {
    if (!selectedCandidate || !startDate) return;
    const { data } = await api.post('/onboarding/tasks/generate', {
      candidateId: selectedCandidate,
      startDate: startDate.format('YYYY-MM-DD'),
    });
    setTasks(data);
  };

  const handleToggle = async (taskId: number): Promise<void> => {
    const { data } = await api.patch(`/onboarding/tasks/${taskId}/toggle`);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? data : t)));
  };

  const isOverdue = (task: OnboardingTask): boolean => {
    if (task.isCompleted || !task.dueDate) return false;
    return dayjs().isAfter(dayjs(task.dueDate), 'day');
  };

  const getTaskStatus = (task: OnboardingTask): string => {
    if (task.isCompleted) return 'completed';
    if (isOverdue(task)) return 'overdue';
    return 'pending';
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  useEffect(() => {
    if (selectedCandidate) {
      loadTasks(selectedCandidate);
    } else {
      setTasks([]);
    }
  }, [selectedCandidate]);

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const overdueCount = tasks.filter((t) => isOverdue(t)).length;

  return (
    <div>
      <Title level={3} className="page-title">
        入职待办
      </Title>

      <div className="toolbar">
        <Space wrap>
          <Select
            placeholder="选择候选人"
            style={{ width: 220 }}
            value={selectedCandidate || undefined}
            onChange={(val) => setSelectedCandidate(val)}
            options={candidates.map((c) => ({ value: c.id, label: c.name }))}
          />
          <DatePicker
            placeholder="入职日期"
            value={startDate}
            onChange={(date) => setStartDate(date)}
            disabled={!selectedCandidate}
          />
          {selectedCandidate && tasks.length === 0 && (
            <button className="ant-btn ant-btn-primary" onClick={handleGenerate} disabled={!startDate}>
              生成待办事项
            </button>
          )}
        </Space>
      </div>

      {tasks.length > 0 && (
        <div style={{ marginTop: 16, marginBottom: 16 }}>
          <Space>
            <Text type="secondary">共 {tasks.length} 项</Text>
            <Text type="success">已完成 {completedCount} 项</Text>
            {overdueCount > 0 && <Text type="danger">逾期 {overdueCount} 项</Text>}
          </Space>
        </div>
      )}

      {tasks.length === 0 ? (
        <Empty description="请选择候选项并生成待办事项" style={{ marginTop: 60 }} />
      ) : (
        <div className="onboarding-task-list">
          {tasks.map((task) => {
            const status = getTaskStatus(task);
            return (
              <div key={task.id} className={`task-item task-${status}`}>
                <Checkbox checked={task.isCompleted} onChange={() => handleToggle(task.id)}>
                  <span className="task-title">{task.title}</span>
                </Checkbox>
                {task.dueDate && (
                  <Text type={status === 'overdue' ? 'danger' : 'secondary'} className="task-due">
                    截止：{dayjs(task.dueDate).format('YYYY-MM-DD')}
                  </Text>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
