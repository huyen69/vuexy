import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Box, Card, Grid, Divider, MenuItem, IconButton, Typography, CardHeader, CardContent } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'
import Icon from 'src/@core/components/icon'
import axios from 'axios'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomTextField from 'src/@core/components/mui/text-field'
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'
import TableHeader from 'src/views/apps/user/list/TableHeader'
import AddUserDrawer from 'src/views/apps/user/list/AddUserDrawer'
import CommonTable from 'src/@core/components/commontable/index.js'
import { fetchData, deleteUser } from 'src/store/apps/user'
import { getInitials } from 'src/@core/utils/get-initials'

const userRoleObj = {
  admin: { icon: 'tabler:device-laptop', color: 'secondary' },
  author: { icon: 'tabler:circle-check', color: 'success' },
  editor: { icon: 'tabler:edit', color: 'info' },
  maintainer: { icon: 'tabler:chart-pie-2', color: 'primary' },
  subscriber: { icon: 'tabler:user', color: 'warning' }
}

const userStatusObj = {
  active: 'success',
  pending: 'warning',
  inactive: 'secondary'
}

const renderClient = row => {
  if (row.avatar?.length) {
    return <CustomAvatar src={row.avatar} sx={{ mr: 2.5, width: 38, height: 38 }} />
  }
  return (
    <CustomAvatar skin='light' color={row.avatarColor} sx={{ mr: 2.5, width: 38, height: 38, fontWeight: 500 }}>
      {getInitials(row.fullName || 'John Doe')}
    </CustomAvatar>
  )
}

const RowOptions = ({ id, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1
      }}
    >
      <IconButton size='small' component={Link} href={`/apps/user/view/account?id=${id}`}>
        <Icon icon='tabler:eye' fontSize={20} />
      </IconButton>
      <IconButton size='small'>
        <Icon icon='tabler:edit' fontSize={20} />
      </IconButton>
      <IconButton size='small' onClick={() => onDelete(id)}>
        <Icon icon='tabler:trash' fontSize={20} />
      </IconButton>
    </Box>
  )
}

const UserList = ({ apiData }) => {
  const [role, setRole] = useState('')
  const [plan, setPlan] = useState('')
  const [value, setValue] = useState('')
  const [status, setStatus] = useState('')
  const [addUserOpen, setAddUserOpen] = useState(false)

  const dispatch = useDispatch()
  const store = useSelector(state => state.user)

  useEffect(() => {
    dispatch(fetchData({ role, status, q: value, currentPlan: plan }))
  }, [dispatch, plan, role, status, value])

  const handleDelete = id => dispatch(deleteUser(id))

  const columns = [
    {
      header: 'User',
      accessor: 'fullName',
      render: row => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {renderClient(row)}
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography
              noWrap
              component={Link}
              href='/apps/user/view/account'
              sx={{
                fontWeight: 500,
                textDecoration: 'none',
                color: 'text.secondary',
                '&:hover': { color: 'primary.main' }
              }}
            >
              {row.fullName}
            </Typography>
            <Typography noWrap variant='body2' sx={{ color: 'text.disabled' }}>
              {row.email}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      header: 'Role',
      accessor: 'role',
      render: row => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography noWrap sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>
            {row.role}
          </Typography>
        </Box>
      )
    },
    {
      header: 'Plan',
      accessor: 'currentPlan',
      render: row => (
        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
          {row.currentPlan}
        </Typography>
      )
    },
    {
      header: 'Billing',
      accessor: 'billing',
      render: row => (
        <Typography noWrap sx={{ color: 'text.secondary' }}>
          {row.billing}
        </Typography>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: row => (
        <CustomChip
          rounded
          skin='light'
          size='small'
          label={row.status}
          color={userStatusObj[row.status]}
          sx={{ textTransform: 'capitalize' }}
        />
      )
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: row => <RowOptions id={row.id} onDelete={handleDelete} />
    }
  ]

  const toggleAddUserDrawer = () => setAddUserOpen(!addUserOpen)

  return (
    <Grid container spacing={6.5}>
      <CommonTable columns={columns} data={store.data} />
      </Grid>
  )
}

export const getStaticProps = async () => {
  const res = await axios.get('/cards/statistics')
  const apiData = res.data
  return { props: { apiData } }
}

export default UserList
