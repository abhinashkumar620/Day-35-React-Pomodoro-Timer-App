import React, { useEffect, useState } from 'react';
import { TiPlus } from "react-icons/ti";
import { CiAlarmOn, CiCalendarDate } from "react-icons/ci";
import '@ant-design/v5-patch-for-react-19';
import { Button, Divider, Form, Input, InputNumber, message, Modal } from 'antd';
import { useGoal } from './zustand/useGole';
import { nanoid } from 'nanoid';
import moment from 'moment';

const App = () => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const { goals, addGoal, setGoals } = useGoal();
  const [activeGoalId, setActiveGoalId] = useState(null);
  const [timerId, setTimerId] = useState(null);

  const startAudio = new Audio('/al.wav');
  const endAudio = new Audio('/al.wav');

  useEffect(() => {
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [timerId]);

  const createGoal = (value) => {
    const newGoal = {
      ...value,
      progress: 0,
      date: new Date(),
      id: nanoid()
    };
    addGoal(newGoal);
    message.success("Goal is created");
    handleClose();
  };

  const handleClose = () => {
    setOpen(false);
    form.resetFields();
  };

  const trackProgress = (goal) => {
    if (activeGoalId) {
      message.warning("Another goal is already running.");
      return;
    }

    startAudio.play().catch(err => console.warn("Start audio error:", err));

    const duration = goal.timer * 60;
    let elapsed = 0;

    const interval = setInterval(() => {
      elapsed += 1;

      setGoals(
        goals.map((g) =>
          g.id === goal.id ? { ...g, progress: elapsed } : g
        )
      );

      if (elapsed >= duration) {
        clearInterval(interval);
        setActiveGoalId(null);
        setTimerId(null);
        endAudio.play().catch(err => console.warn("End audio error:", err));
        message.success(`Goal "${goal.title}" completed!`);
      }
    }, 1000);

    setActiveGoalId(goal.id);
    setTimerId(interval);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className='bg-gray-300 min-h-screen'>
      <div className='w-9/12 mx-auto bg-white'>
        <div className='text-center py-10 bg-[linear-gradient(258deg,_#667eea,_#764ba2)] rounded-b-lg flex justify-center items-center flex-col'>
          <h2 className='text-3xl font-bold mb-4 text-white/90'>Pomodoro Timer</h2>
          <p className='text-gray-200 text-lg'>
            Stay focused and boost your productivity with the Pomodoro technique.
            Work in short, timed sessions and take regular breaks to recharge.
          </p>
          <button
            onClick={() => setOpen(true)}
            className='flex justify-center items-center px-7 py-2 bg-[linear-gradient(111deg,_#a1c4fd,_#c2e9fb)] rounded-xl mt-4 font-bold text-xl gap-1 active:scale-90 duration-300 transition-transform shadow-xl '
          >
            <TiPlus /> Add Task
          </button>
        </div>

        <div className='p-7 space-y-11'>
          {goals.map((item) => {
            const isRunning = activeGoalId === item.id;
            const isDisabled = activeGoalId && !isRunning;
            const remaining = Math.max(item.timer * 60 - item.progress, 0);

            return (
              <div key={item.id} className='border p-4 border-gray-600 rounded-lg hover:shadow-xl duration-300 hover:bg-slate-200'>
                <div>
                  <h1 className='text-md font-semibold'>{item.title}</h1>
                  <p className='text-gray-600'>{item.description}</p>
                  <label className=' text-lg font-medium  text-gray-600 flex items-center gap-2 mt-2'>
                    <CiCalendarDate className='text-3xl' />
                    {moment(item.date).format('DD MMM, YYYY hh:mm A')}
                  </label>
                  <div className='mt-2 flex items-center gap-4'>
                    <h1 className='text-2xl font-bold'>
                      {formatTime(item.progress)} / {formatTime(item.timer * 60)}
                    </h1>
                    <button
                      onClick={() => trackProgress(item)}
                      disabled={isDisabled}
                      className={`flex justify-center items-center px-6 py-2 rounded-xl text-white mt-4 font-semibold text-lg gap-1 active:scale-90 duration-300 transition-transform 
                        ${isRunning ? 'bg-green-700' : 'bg-[linear-gradient(314deg,_#30cfd0,_#330867)]'}
                        ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
                      `}
                    >
                      <CiAlarmOn className='text-2xl font-bold' />
                      {isRunning ? "Running..." : "Start"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal open={open} footer={null} onCancel={handleClose} title='Create New Goal'>
        <Divider />
        <Form layout='vertical' onFinish={createGoal} form={form}>
          <Form.Item label='Goal Title' name='title' rules={[{ required: true }]}>
            <Input size='large' placeholder='Enter goal title' />
          </Form.Item>
          <Form.Item label='Description' name='description' rules={[{ required: true }]}>
            <Input.TextArea size='large' placeholder='Enter description' />
          </Form.Item>
          <Form.Item label='Time (minutes)' name='timer' rules={[{ required: true, type: 'number', min: 1 }]}>
            <InputNumber size='large' placeholder='Timer in minutes' className='!w-full' />
          </Form.Item>
          <Form.Item>
            <Button htmlType='submit' size='large' type='primary'>Submit</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default App;
