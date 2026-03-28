import React from 'react'
import type { LoaderFunctionArgs } from 'react-router'
import { getAllTrips, getTripById } from '~/appwrite/trips';
import type { Route } from './+types/trip-detail';
import { cn, getFirstWord, parseTripData } from '~/lib/utils';
import { Header, InfoPill, TripCard } from 'components';
import { ChipDirective, ChipListComponent, ChipsDirective } from '@syncfusion/ej2-react-buttons';

export const loader = async ({params}: LoaderFunctionArgs) =>{
    const {tripId} = params;
    if(!tripId) throw new Error ('trip ID is required');

    const [trip, trips] = await Promise.all([
        getTripById(tripId),
        getAllTrips(4,0)
    ])

    return {
        trip,
        allTrips: trips.allTrips.map(({$id, tripDetails, imageUrls}) => ({
            ...parseTripData(tripDetails),
            imageUrls: imageUrls ?? [],

        }))
    }
    
}
const TripDeatil = ({loaderData}: Route.ComponentProps) => {
    const imageUrls = loaderData?.trip?.imageUrls || [];
    const tripData = parseTripData(loaderData?.trip?.tripDetails);
    const {
        name, duration, itinerary, travelStyle, groupType, budget, interests, estimatedPrice,
        description, bestTimeToVisit, weatherInfo, country
    } = tripData || {};

    const allTrips = loaderData.allTrips as Trip[] | []; 

    const pillItems = [
        {text:travelStyle, bg: '!bg-pink-100 !text-pink-500'},
        {text:groupType, bg: '!bg-blue-100 !text-primary-500'},
        {text:budget, bg: '!bg-green-100 !text-success-700'},
        {text:interests, bg: '!bg-blue-200 !text-blue-700'},
    ]

    const visitTimeAndWeatherInfo = [
        {title: 'Best Time to Visit:', items: bestTimeToVisit},
        {title: 'Weather:', items: weatherInfo}
    ]

type HeaderProps = {
  title: string;
  titleClass?: string;
  description?: string;
  descriptionClass?: string;
};

const Header = ({ title, description, titleClass, descriptionClass }: HeaderProps) => {
  return (
    <header>
      <h1 className={titleClass}>{title}</h1>
      <p className={descriptionClass}>{description}</p>
    </header>
  );
};

  return (
    <main className='travel-detail wrapper'>
        <Header title='Trip Details' description='View and edit AI-generated travel plans'
        descriptionClass='text-lg text-gray-100 font-semibold'
        titleClass="text-3xl font-bold text-dark-50"
        />
        <section className='container wrapper-md'>
            <header>
                <h1 className='p-40-semibold text-dark-100'>
                    {name}
                </h1>
                <div className='flex items-center gap-5'>
                  <InfoPill 
                    text={`${duration} day plan`}
                    image="/assets/icons/calendar.svg"
                  />

                  <InfoPill 
                    text={itinerary?. slice(0,3).map((item) => item.location).join(', ') || ""}
                    image="/assets/icons/location-mark.svg"
                  />
                </div>
            </header>

            <section className='gallery'>
                {imageUrls.map((url: string, i: number) => (
                    <img 
                    src={url}
                    key={i}
                    className={cn('w-full rounded-xl object-cover', i === 0
                        ? 'md:col-span-2 md:row-span-2 h-[330px]'
                        : 'md:row-end h-[150px]'
                    )}
                    />
                ))}
            </section>

            <section className='flex gap-3 md:gap-5 items-center flex-wrap'>
                <ChipListComponent id='travel-chip'>
                    <ChipsDirective>
                        {pillItems.map((pill, i) =>(
                            <ChipDirective
                            key={i}
                            text={getFirstWord(pill.text)}
                            cssClass={`${pill.bg} !text-base !font-medium !px-4`}
                            />
                        ))}
                    </ChipsDirective>
                </ChipListComponent>

                <ul className='flex gap-1 items-center'>
                    {Array(5).fill('null').map((_, index) => (
                        <li key={index}>
                            <img
                                src='/assets/icons/star.svg'
                                alt='star'
                                className='size-[18px]'
                            />
                        </li>
                    ))}

                    <li className='ml-1'>
                        <ChipListComponent>
                            <ChipsDirective>
                                <ChipDirective
                                text='4.9/5'
                                cssClass='!bg-yellow-50 !text-yellow-700'
                                />
                            </ChipsDirective>
                        </ChipListComponent>
                    </li>
                </ul>
            </section>

            <section className='title'>
                <article>
                    <h3>
                        {duration}-Day {country} {travelStyle} Trip
                    </h3>
                    <p>{budget}, {groupType} and {interests}</p>
                </article>
                <h2>{estimatedPrice}</h2>
            </section>

            <p className='text-sm md:text-lg font-normal text-dark-400'>{description}</p>

            <ul className='itinerary'>
                {itinerary?.map((dayPlan: DayPlan, index: number) => (
                    <li key={index}>
                        <h3>
                            {dayPlan.day}: {dayPlan.location}
                        </h3>

                        <ul>
                            {dayPlan.activities.map((activity, index: number) =>(
                                <li key={index}>
                                    <span className='flex-shring-0 p-18-semibold'>{activity.time}</span>
                                    <p className='flex-grow'>{activity.description}</p>
                                </li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>

            {visitTimeAndWeatherInfo.map((section) => (
                <section key={section.title} className='visit'>
                    <div>
                        <h3>{section.title}</h3>
                        <ul>
                            {section.items?.map((item) => (
                                <li key={item}>
                                    <p className='flex-grow'>{item}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            ))}
        </section>

        <section className='flex flex-col gap-6'>
                <h2 className='p-24-semibold text-dark-100'>Popular Trips</h2>

                <div className='trip-grid'>
                    
                    {allTrips.map((trip) => (
                        <TripCard
                            key={trip.id}
                            id={trip.id}
                            name={trip.name}
                            imageUrl={trip.imageUrls[0]}
                            location={trip.itinerary?.[0]?.location ?? ""}
                            tags={[trip.interests, trip.travelStyle]}
                            price={trip.estimatedPrice}
                        />
                    ))}
                </div> 
            </section>
    </main>
  )
}

export default TripDeatil