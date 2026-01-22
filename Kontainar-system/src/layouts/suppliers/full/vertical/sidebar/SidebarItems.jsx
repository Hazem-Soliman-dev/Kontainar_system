import React, { useContext, useMemo } from 'react';
import Menuitems from './MenuItems.jsx';
import { useLocation, useParams } from 'react-router-dom';
import { Box, List, useMediaQuery } from '@mui/material';
import { CustomizerContext } from '../../../../../context/CustomizerContext.jsx';

import NavItem from './NavItem/index.jsx';
import NavCollapse from './NavCollapse/index.jsx';
import NavGroup from './NavGroup/NavGroup.jsx';

// Helper function to inject supplierId into href
const injectSupplierId = (items, supplierId) => {
  if (!supplierId) return items;
  
  return items.map((item) => {
    const newItem = { ...item };
    
    // Handle dashboard - special case
    if (item.href === '/suppliers') {
      newItem.href = `/suppliers/${supplierId}/dashboard`;
    } else if (item.href && item.href.startsWith('/suppliers/') && !item.href.includes('/:supplierId')) {
      // Replace /suppliers/ with /suppliers/:supplierId/
      newItem.href = item.href.replace('/suppliers/', `/suppliers/${supplierId}/`);
    }
    
    // Recursively handle children
    if (item.children) {
      newItem.children = injectSupplierId(item.children, supplierId);
    }
    
    return newItem;
  });
};

const SidebarItems = () => {
  const { pathname } = useLocation();
  const { supplierId } = useParams();
  const pathDirect = pathname;
  const pathWithoutLastPart = pathname.slice(0, pathname.lastIndexOf('/'));
  const { isSidebarHover, isCollapse, isMobileSidebar, setIsMobileSidebar } =
    useContext(CustomizerContext);

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? isCollapse == 'mini-sidebar' && !isSidebarHover : '';

  // Transform menu items to include supplierId
  const menuItemsWithSupplierId = useMemo(() => {
    return injectSupplierId(Menuitems, supplierId);
  }, [supplierId]);

  return (
    <Box sx={{ px: 3 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {menuItemsWithSupplierId.map((item, index) => {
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
