import React, { useContext, useMemo } from 'react';
import Menuitems from './MenuItems.jsx';
import { useLocation, useParams } from 'react-router-dom';
import { Box, List, useMediaQuery } from '@mui/material';
import { CustomizerContext } from '../../../../../context/CustomizerContext.jsx';

import NavItem from './NavItem/index.jsx';
import NavCollapse from './NavCollapse/index.jsx';
import NavGroup from './NavGroup/NavGroup.jsx';

// Helper function to inject storeId into href
const injectStoreId = (items, storeId) => {
  if (!storeId) return items;
  
  return items.map((item) => {
    const newItem = { ...item };
    
    // Handle dashboard - special case
    if (item.href === '/sub-stores') {
      newItem.href = `/sub-stores/${storeId}/dashboard`;
    } else if (item.href && item.href.startsWith('/sub-stores/') && !item.href.includes('/:storeId')) {
      // Replace /sub-stores/ with /sub-stores/:storeId/
      newItem.href = item.href.replace('/sub-stores/', `/sub-stores/${storeId}/`);
    }
    
    // Recursively handle children
    if (item.children) {
      newItem.children = injectStoreId(item.children, storeId);
    }
    
    return newItem;
  });
};

const SidebarItems = () => {
  const { pathname } = useLocation();
  const { storeId } = useParams();
  const pathDirect = pathname;
  const pathWithoutLastPart = pathname.slice(0, pathname.lastIndexOf('/'));
  const { isSidebarHover, isCollapse, isMobileSidebar, setIsMobileSidebar } =
    useContext(CustomizerContext);

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? isCollapse == 'mini-sidebar' && !isSidebarHover : '';

  // Transform menu items to include storeId
  const menuItemsWithStoreId = useMemo(() => {
    return injectStoreId(Menuitems, storeId);
  }, [storeId]);

  return (
    <Box sx={{ px: 3 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {menuItemsWithStoreId.map((item, index) => {
          // {/********SubHeader**********/}
          if (item.subheader) {
            return <NavGroup item={item} hideMenu={hideMenu} key={item.subheader} />;

            // {/********If Sub Menu**********/}
            /* eslint no-else-return: "off" */
          } else if (item.children) {
            return (
              <NavCollapse
                menu={item}
                pathDirect={pathDirect}
                hideMenu={hideMenu}
                pathWithoutLastPart={pathWithoutLastPart}
                level={1}
                key={item.id}
                onClick={() => setIsMobileSidebar(!isMobileSidebar)}
              />
            );

            // {/********If Sub No Menu**********/}
          } else {
            return (
              <NavItem
                item={item}
                key={item.id}
                pathDirect={pathDirect}
                hideMenu={hideMenu}
                onClick={() => setIsMobileSidebar(!isMobileSidebar)}
              />
            );
          }
        })}
      </List>
    </Box>
  );
};
export default SidebarItems;
