import React from 'react'
import { useSlider } from './motion.js'

/** A switch between a few options: [{ value, label, icon?, id? }] */
export default function Segmented({ value, onChange, options, label }) {
  const box = useSlider('[aria-pressed="true"]')
  return (
    <div className="segmented slider" role="group" aria-label={label} ref={box}>
      {options.map(({ value: option, label: text, icon: Icon, id }) => (
        <button key={text} id={id} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>
          {Icon && <Icon size={13} />} {text}
        </button>
      ))}
    </div>
  )
}
