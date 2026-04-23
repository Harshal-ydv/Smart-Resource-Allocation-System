export default function WhatsAppSimulator({ messages, onSend }) {
  return (
    <div className="bg-[#0b141a] rounded-[2rem] p-4 border-8 border-slate-700 h-[560px] flex flex-col">
      <h4 className="text-center text-sm mb-3">RespondNow Bot</h4>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {messages.map((m, i) => <div key={i} className={`max-w-[80%] p-2 rounded-xl text-sm ${m.type === 'user' ? 'ml-auto bg-[#005c4b]' : 'bg-[#202c33]'}`}>{m.text}</div>)}
      </div>
      <button className="mt-3 bg-accentGreen text-black rounded-lg py-2 font-medium" onClick={onSend}>Send</button>
    </div>
  );
}
