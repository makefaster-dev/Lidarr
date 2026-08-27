import PropTypes from 'prop-types';
import React, { lazy, Suspense } from 'react';
import { Redirect, Route } from 'react-router-dom';
import ArtistIndex from 'Artist/Index/ArtistIndex';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import Switch from 'Components/Router/Switch';
import getPathWithUrlBase from 'Utilities/getPathWithUrlBase';

// Every route other than the default artist index is lazy loaded, so the code
// for pages a user is not looking at stays off the initial load's critical path.

const BlocklistConnector = lazy(() => import('Activity/Blocklist/BlocklistConnector'));
const HistoryConnector = lazy(() => import('Activity/History/HistoryConnector'));
const QueueConnector = lazy(() => import('Activity/Queue/QueueConnector'));
const AlbumDetailsPageConnector = lazy(() => import('Album/Details/AlbumDetailsPageConnector'));
const ArtistDetailsPageConnector = lazy(() => import('Artist/Details/ArtistDetailsPageConnector'));
const CalendarPageConnector = lazy(() => import('Calendar/CalendarPageConnector'));
const NotFound = lazy(() => import('Components/NotFound'));
const AddNewItemConnector = lazy(() => import('Search/AddNewItemConnector'));
const CustomFormatSettingsPage = lazy(() => import('Settings/CustomFormats/CustomFormatSettingsPage'));
const DownloadClientSettingsConnector = lazy(() => import('Settings/DownloadClients/DownloadClientSettingsConnector'));
const GeneralSettingsConnector = lazy(() => import('Settings/General/GeneralSettingsConnector'));
const ImportListSettingsConnector = lazy(() => import('Settings/ImportLists/ImportListSettingsConnector'));
const IndexerSettingsConnector = lazy(() => import('Settings/Indexers/IndexerSettingsConnector'));
const MediaManagementConnector = lazy(() => import('Settings/MediaManagement/MediaManagementConnector'));
const MetadataSettings = lazy(() => import('Settings/Metadata/MetadataSettings'));
const NotificationSettings = lazy(() => import('Settings/Notifications/NotificationSettings'));
const Profiles = lazy(() => import('Settings/Profiles/Profiles'));
const QualityConnector = lazy(() => import('Settings/Quality/QualityConnector'));
const Settings = lazy(() => import('Settings/Settings'));
const TagSettings = lazy(() => import('Settings/Tags/TagSettings'));
const UISettingsConnector = lazy(() => import('Settings/UI/UISettingsConnector'));
const BackupsConnector = lazy(() => import('System/Backup/BackupsConnector'));
const LogsTableConnector = lazy(() => import('System/Events/LogsTableConnector'));
const Logs = lazy(() => import('System/Logs/Logs'));
const PluginsConnector = lazy(() => import('System/Plugins/PluginsConnector'));
const Status = lazy(() => import('System/Status/Status'));
const Tasks = lazy(() => import('System/Tasks/Tasks'));
const Updates = lazy(() => import('System/Updates/Updates'));
const UnmappedFilesTableConnector = lazy(() => import('UnmappedFiles/UnmappedFilesTableConnector'));
const CutoffUnmetConnector = lazy(() => import('Wanted/CutoffUnmet/CutoffUnmetConnector'));
const MissingConnector = lazy(() => import('Wanted/Missing/MissingConnector'));

function AppRoutes(props) {
  const {
    app
  } = props;

  return (
    <Suspense fallback={<LoadingIndicator />}>
      <Switch>
        {/*
        Artist
      */}

        <Route
          exact={true}
          path="/"
          component={ArtistIndex}
        />

        {
          window.Lidarr.urlBase &&
            <Route
              exact={true}
              path="/"
              addUrlBase={false}
              render={() => {
                return (
                  <Redirect
                    to={getPathWithUrlBase('/')}
                    component={app}
                  />
                );
              }}
            />
        }

        <Route
          path="/add/search"
          component={AddNewItemConnector}
        />

        <Route
          path="/artisteditor"
          exact={true}
          render={() => {
            return (
              <Redirect
                to={getPathWithUrlBase('/')}
                component={app}
              />
            );
          }}
        />

        <Route
          path="/albumstudio"
          exact={true}
          render={() => {
            return (
              <Redirect
                to={getPathWithUrlBase('/')}
                component={app}
              />
            );
          }}
        />

        <Route
          path="/unmapped"
          component={UnmappedFilesTableConnector}
        />

        <Route
          path="/artist/:foreignArtistId"
          component={ArtistDetailsPageConnector}
        />

        <Route
          path="/album/:foreignAlbumId"
          component={AlbumDetailsPageConnector}
        />

        {/*
        Calendar
      */}

        <Route
          path="/calendar"
          component={CalendarPageConnector}
        />

        {/*
        Activity
      */}

        <Route
          path="/activity/history"
          component={HistoryConnector}
        />

        <Route
          path="/activity/queue"
          component={QueueConnector}
        />

        <Route
          path="/activity/blocklist"
          component={BlocklistConnector}
        />

        {/*
        Wanted
      */}

        <Route
          path="/wanted/missing"
          component={MissingConnector}
        />

        <Route
          path="/wanted/cutoffunmet"
          component={CutoffUnmetConnector}
        />

        {/*
        Settings
      */}

        <Route
          exact={true}
          path="/settings"
          component={Settings}
        />

        <Route
          path="/settings/mediamanagement"
          component={MediaManagementConnector}
        />

        <Route
          path="/settings/profiles"
          component={Profiles}
        />

        <Route
          path="/settings/quality"
          component={QualityConnector}
        />

        <Route
          path="/settings/customformats"
          component={CustomFormatSettingsPage}
        />

        <Route
          path="/settings/indexers"
          component={IndexerSettingsConnector}
        />

        <Route
          path="/settings/downloadclients"
          component={DownloadClientSettingsConnector}
        />

        <Route
          path="/settings/importlists"
          component={ImportListSettingsConnector}
        />

        <Route
          path="/settings/connect"
          component={NotificationSettings}
        />

        <Route
          path="/settings/metadata"
          component={MetadataSettings}
        />

        <Route
          path="/settings/tags"
          component={TagSettings}
        />

        <Route
          path="/settings/general"
          component={GeneralSettingsConnector}
        />

        <Route
          path="/settings/ui"
          component={UISettingsConnector}
        />

        {/*
        System
      */}

        <Route
          path="/system/status"
          component={Status}
        />

        <Route
          path="/system/tasks"
          component={Tasks}
        />

        <Route
          path="/system/backup"
          component={BackupsConnector}
        />

        <Route
          path="/system/updates"
          component={Updates}
        />

        <Route
          path="/system/plugins"
          component={PluginsConnector}
        />

        <Route
          path="/system/events"
          component={LogsTableConnector}
        />

        <Route
          path="/system/logs/files"
          component={Logs}
        />

        {/*
        Not Found
      */}

        <Route
          path="*"
          component={NotFound}
        />

      </Switch>
    </Suspense>
  );
}

AppRoutes.propTypes = {
  app: PropTypes.func.isRequired
};

export default AppRoutes;
