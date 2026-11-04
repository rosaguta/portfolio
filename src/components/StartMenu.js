import { Moon, RotateCw, Power } from 'lucide-react'

const items = [
    { action: 'sleep', label: 'Sleep', Icon: Moon, iconClass: 'stroke-pink-500' },
    { action: 'restart', label: 'Restart', Icon: RotateCw, iconClass: 'stroke-purple-500' },
    { action: 'shutdown', label: 'Shutdown', Icon: Power, iconClass: 'stroke-red-500' },
]

export default function StartMenu({ onPowerAction }) {
    return (
        <div className="bg-neutral-900 bg-opacity-60 w-60 h-40 rounded-xl py-4 px-5 backdrop-blur-sm flex flex-col">
            {items.map(({ action, label, Icon, iconClass }) => (
                <button
                    key={action}
                    type="button"
                    onClick={() => onPowerAction?.(action)}
                    className="py-2 flex w-full text-left hover:bg-black hover:bg-opacity-20 rounded-lg"
                >
                    <Icon className={`mx-1 scale-90 ${iconClass}`} />
                    <p className='text-sm'>{label}</p>
                </button>
            ))}
        </div>
    )
}
