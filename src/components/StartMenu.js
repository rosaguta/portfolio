import { Moon, RotateCw, Power, MonitorCog } from 'lucide-react'

const items = [
    { action: 'sleep', label: 'Sleep', Icon: Moon, iconClass: 'stroke-pink-500' },
    { action: 'restart', label: 'Restart', Icon: RotateCw, iconClass: 'stroke-purple-500' },
    { action: 'shutdown', label: 'Shutdown', Icon: Power, iconClass: 'stroke-red-500' },
]

export default function StartMenu({ onPowerAction, introAnimation, onToggleIntroAnimation }) {
    return (
        <div className="bg-neutral-900/60 w-60 rounded-xl py-4 px-5 backdrop-blur-xs flex flex-col">
            {items.map(({ action, label, Icon, iconClass }) => (
                <button
                    key={action}
                    type="button"
                    onClick={() => onPowerAction?.(action)}
                    className="py-2 flex w-full text-left cursor-pointer hover:bg-black/20 rounded-lg"
                >
                    <Icon className={`mx-1 scale-90 ${iconClass}`} />
                    <p className='text-sm'>{label}</p>
                </button>
            ))}

            <div role="separator" className="my-2 h-px bg-white/10" />

            {/* Plays the boot + login animation when the site is opened. */}
            <button
                type="button"
                role="switch"
                aria-checked={introAnimation}
                onClick={onToggleIntroAnimation}
                title="Play the boot and login animation when the site opens"
                className="py-2 flex w-full items-center text-left cursor-pointer hover:bg-black/20 rounded-lg"
            >
                <MonitorCog className="mx-1 scale-90 stroke-purple-300" />
                <p className='text-sm flex-1'>Startup animation</p>
                <span className={`mr-1 w-9 h-5 shrink-0 rounded-full p-0.5 transition-colors ${introAnimation ? 'bg-pink-500' : 'bg-neutral-600'}`}>
                    <span className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${introAnimation ? 'translate-x-4' : ''}`} />
                </span>
            </button>
        </div>
    )
}
