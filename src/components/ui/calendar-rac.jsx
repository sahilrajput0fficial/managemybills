"use client"

import React from "react"
import { cn } from "../../lib/utils"
import { getLocalTimeZone, today } from "@internationalized/date"
import {
  Button,
  CalendarCell as CalendarCellRac,
  CalendarGridBody as CalendarGridBodyRac,
  CalendarGridHeader as CalendarGridHeaderRac,
  CalendarGrid as CalendarGridRac,
  CalendarHeaderCell as CalendarHeaderCellRac,
  Calendar as CalendarRac,
  Heading as HeadingRac,
  RangeCalendar as RangeCalendarRac,
  composeRenderProps,
} from "react-aria-components"
import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons"

const Calendar = ({ className, ...props }) => {
  return (
    <CalendarRac
      className={composeRenderProps(className, (className) =>
        cn("p-3", className)
      )}
      {...props}
    >
      <CalendarHeader />
      <CalendarGrid>
        <CalendarGridHeader>
          {(day) => <CalendarHeaderCell>{day}</CalendarHeaderCell>}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => <CalendarCell date={date} />}
        </CalendarGridBody>
      </CalendarGrid>
    </CalendarRac>
  )
}

const RangeCalendar = ({
  className,
  ...props
}) => {
  return (
    <RangeCalendarRac
      className={composeRenderProps(className, (className) =>
        cn("p-1", className)
      )}
      {...props}
    >
      <CalendarHeader />
      <CalendarGrid>
        <CalendarGridHeader>
          {(day) => <CalendarHeaderCell>{day}</CalendarHeaderCell>}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => <CalendarCell date={date} />}
        </CalendarGridBody>
      </CalendarGrid>
    </RangeCalendarRac>
  )
}

const CalendarHeader = () => {
  return (
    <header className="flex w-full items-center justify-between gap-1 pb-4">
      <HeadingRac className="text-sm font-medium" />
      <div className="flex items-center gap-1">
        <CalendarNavigationButton slot="previous">
          <ChevronLeftIcon className="h-4 w-4" />
        </CalendarNavigationButton>
        <CalendarNavigationButton slot="next">
          <ChevronRightIcon className="h-4 w-4" />
        </CalendarNavigationButton>
      </div>
    </header>
  )
}

const CalendarNavigationButton = ({
  className,
  ...props
}) => {
  return (
    <Button
      className={composeRenderProps(className, (className) =>
        cn(
          "flex h-7 w-7 items-center justify-center rounded-md border border-input bg-background p-0 text-sm font-medium shadow-sm hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
          className
        )
      )}
      {...props}
    />
  )
}

const CalendarGrid = ({
  className,
  ...props
}) => {
  return (
    <CalendarGridRac
      className={composeRenderProps(className, (className) =>
        cn("w-full border-collapse space-y-1", className)
      )}
      {...props}
    />
  )
}

const CalendarGridHeader = ({
  className,
  ...props
}) => {
  return (
    <CalendarGridHeaderRac
      className={composeRenderProps(className, (className) =>
        cn("flex", className)
      )}
      {...props}
    />
  )
}

const CalendarHeaderCell = ({
  className,
  ...props
}) => {
  return (
    <CalendarHeaderCellRac
      className={composeRenderProps(className, (className) =>
        cn(
          "w-9 rounded-md text-[0.8rem] font-normal text-muted-foreground",
          className
        )
      )}
      {...props}
    />
  )
}

const CalendarGridBody = ({
  className,
  ...props
}) => {
  return (
    <CalendarGridBodyRac
      className={composeRenderProps(className, (className) =>
        cn("flex flex-col gap-1", className)
      )}
      {...props}
    />
  )
}

const CalendarCell = ({
  className,
  date,
  ...props
}) => {
  const isToday = today(getLocalTimeZone()).compare(date) === 0
  return (
    <CalendarCellRac
      date={date}
      className={composeRenderProps(className, (className, { isSelected, isSelectionStart, isSelectionEnd, isFocusVisible, isDisabled, isOutsideMonth }) =>
        cn(
          "relative flex h-9 w-9 items-center justify-center rounded-md p-0 text-sm font-normal transition-colors outline-none",
          "hover:bg-slate-100 dark:hover:bg-slate-800",
          isSelected && !isSelectionStart && !isSelectionEnd && "bg-primary/10 text-primary hover:bg-primary/20",
          isSelectionStart && "bg-primary text-primary-foreground rounded-l-md hover:bg-primary/90",
          isSelectionEnd && "bg-primary text-primary-foreground rounded-r-md hover:bg-primary/90",
          isFocusVisible && "ring-2 ring-primary ring-offset-2",
          isDisabled && "pointer-events-none opacity-50",
          isOutsideMonth && "text-slate-300 dark:text-slate-600 pointer-events-none",
          isToday && !isSelected && "border border-primary/30 text-primary font-bold",
          className
        )
      )}
      {...props}
    />
  )
}


export { Calendar, RangeCalendar }
