import { Header } from 'components'
import { GridComponent, ColumnDirective, ColumnsDirective } from "@syncfusion/ej2-react-grids"
import { cn, formatDate } from '~/lib/utils'
import { getAllUsers } from '~/appwrite/auth'
import type { Route } from './+types/all-users'

export const loader = async () => {
  const { users, total } = await getAllUsers(10, 0);

  const formattedUsers = users.map((users: any) => ({
    id: users.$id,
    name: users.name || "",
    email: users.email || "",
    imageUrl: users.imageUrl || "",
    joinedAt: users.joinedAt || "",
    status: users.status || "user",
  }));

  return { users: formattedUsers, total };
};

const AllUsers = ({loaderData}: Route.ComponentProps) => {
  const {users} = loaderData;

  return (
    <main className='all-users wrapper'>
      <Header
        title="Manage Users"
        description="Filter, sort, and access detailed user profiles"
      />

      <GridComponent dataSource={users || []} gridLines='None'>
        <ColumnsDirective>
          <ColumnDirective
            field="name"
            headerText="Name"
            width="200"
            textAlign="Left"
            template={(props: UserData) => (
            <div className='flex items-center gap-1.5 px-4'> 
              <img
                referrerPolicy='no-referrer'
                src={props?.imageUrl || "/default-avatar.png"}
                alt='user'
                className='rounded-full size-8 aspect-square'
              />
              <span>{props?.name || "No Name"}</span>
            </div>
)}
          />

          <ColumnDirective
          field='email'
          headerText='Email'
          width="150"
          textAlign='Left'
        />

        <ColumnDirective
          field='joinedAt'
          headerText='Date Joined'
          width="140"
          textAlign='Left'
          template={({ joinedAt }: { joinedAt?: string }) =>
            joinedAt ? formatDate(joinedAt) : "N/A"
          }
        />

        <ColumnDirective
          field='status'
          headerText='Type'
          width="100"
          textAlign='Left'
          template={({ status }: UserData) => {
          const safeStatus = status || "unknown";

          return (
            <article className={cn(
              'status-column',
              safeStatus === 'user' ? 'bg-success-50' : 'bg-light-300'
            )}>
              <div className={cn(
                'size-1.5 rounded-b-full',
                safeStatus === 'user' ? 'bg-success-500' : 'bg-gray-500'
              )}/>
              <h3 className={cn(
                'font-inter text-xs font-medium',
                safeStatus === 'user' ? 'text-success-500' : 'text-gray-500'
              )}>
                {safeStatus}
              </h3>
            </article>
          );
        }}
        />
        </ColumnsDirective>
      </GridComponent>
    </main>
  )
}

export default AllUsers