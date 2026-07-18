import React from 'react';
import { useApp } from '../context/AppContext';
import { DeviceManager } from '../components/PageComponents';

export function DevicePage() {
  const { devices, deviceCatalog, onAddDevice, addDevice, onRenameDevice, renameDevice, onDeleteDevice, deleteDevice, onExportDevices, exportDevices, onImportDevices, importDevices, parts, partsCatalog, onAddPart, addPart, onRenamePart, renamePart, onDeletePart, deletePart, onExportParts, exportParts, onImportParts, importParts, machines, machineCatalog, onAddMachine, addMachine, onRenameMachine, renameMachine, onDeleteMachine, deleteMachine, onExportMachines, exportMachines, onImportMachines, importMachines, dongMayCatalog, addDongMay, renameDongMay, deleteDongMay, exportDongMay, importDongMay } = useApp();

  return (
    <>
          <DeviceManager
            devices={deviceCatalog} onAddDevice={addDevice} onRenameDevice={renameDevice} onDeleteDevice={deleteDevice}
            onExportDevices={exportDevices} onImportDevices={importDevices}
            parts={partsCatalog} onAddPart={addPart} onRenamePart={renamePart} onDeletePart={deletePart}
            onExportParts={exportParts} onImportParts={importParts}
            machines={machineCatalog} onAddMachine={addMachine} onRenameMachine={renameMachine} onDeleteMachine={deleteMachine}
            onExportMachines={exportMachines} onImportMachines={importMachines}
            dongMayCatalog={dongMayCatalog} onAddDongMay={addDongMay} onRenameDongMay={renameDongMay} onDeleteDongMay={deleteDongMay}
            onExportDongMay={exportDongMay} onImportDongMay={importDongMay}
          />

    </>
  );
}
